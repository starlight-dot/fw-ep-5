import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import {
  colors,
  getAccent,
  glowDropShadow,
  glowText,
  motion,
  radius,
  spacing,
  typography,
} from "../../design/tokens";
import { countUp, gaugeFill, pulse, riseAndScale } from "../../utils/dynamics";
import type { VisualProps } from "./types";

interface Stat {
  value: number;
  unit: string;
  name: string;
}
interface Comparison {
  label: string;
  value: string;
}
interface LooseData {
  stat?: Stat;
  comparison?: Comparison;
  pots?: string[];
}

// 좌표는 component(visual area, 1760×740) 기준
// 화면 좌표 → component: x-80, y-280
//
// 레이아웃 (component 좌표)
//   좌측 영역: x=0~860      (화면 80~940)
//   우측 영역: x=900~1760   (화면 980~1840)
//   y=20    헤더            (화면 300)
//   y=70    서브헤더         (화면 350)
//   y=150~420   카드 영역    (화면 430~700)
//   y=466~714   원형 게이지   (반지름 110, 중심 y=590, 화면 870)

const COL_W = 860;
const LEFT_X = 0;
const RIGHT_X = 900;

const HEADER_Y = 20;
const SUBHEAD_Y = 70;
const GRID_Y = 150;
const GRID_H = 270;

// 좌측 4×4 그리드
const CARD_W = 180;
const CARD_H = 56;
const CARD_GAP = 12;
const GRID_COLS = 4;
const GRID_ROWS = 4;
const GRID_INNER_W = GRID_COLS * CARD_W + (GRID_COLS - 1) * CARD_GAP; // 756
const GRID_INNER_H = GRID_ROWS * CARD_H + (GRID_ROWS - 1) * CARD_GAP; // 260
const GRID_OFFSET_X = (COL_W - GRID_INNER_W) / 2; // 52
const GRID_OFFSET_Y = (GRID_H - GRID_INNER_H) / 2; // 5

// 우측 큰 카드
const BIG_CARD_W = 380;
const BIG_CARD_H = 100;
const BIG_CARD_GAP = 24;
const BIG_TOTAL_H = BIG_CARD_H * 2 + BIG_CARD_GAP; // 224
const BIG_OFFSET_Y = (GRID_H - BIG_TOTAL_H) / 2; // 23

// 게이지
const GAUGE_R = 110;
const GAUGE_STROKE = 14;
const GAUGE_CIRC = 2 * Math.PI * GAUGE_R;
const GAUGE_BOX = (GAUGE_R + GAUGE_STROKE) * 2;
const GAUGE_CY = 590;
const LEFT_GAUGE_CX = 430;
const RIGHT_GAUGE_CX = 1330;

// 페이즈 타이밍 (30fps, 22초 = 660프레임)
const HEADER_LEFT_START = 60;
const HEADER_RIGHT_START = 75;
const SUBHEAD_LEFT_START = 78;
const SUBHEAD_RIGHT_START = 93;

const GRID_START = 150;
const CARD_DELAY = 12;

const RIGHT_CARD_1_START = 220;
const RIGHT_CARD_2_START = 250;
const RIGHT_GLOW_START = 360;

const LEFT_GAUGE_START = 480;
const LEFT_GAUGE_DURATION = 60;
const RIGHT_GAUGE_START = 600;
const RIGHT_GAUGE_DURATION = 40;

const COMP_VAL = 20;

export const LagLoose: React.FC<VisualProps<LooseData>> = ({ visualData }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const stat = visualData?.stat;
  const comparison = visualData?.comparison;
  const pots = visualData?.pots ?? [];

  const trump = getAccent("trump");
  const info = getAccent("info");

  // 좌측 게이지
  const trumpTarget = stat?.value ?? 80;
  const trumpDash = gaugeFill(
    frame,
    LEFT_GAUGE_START,
    LEFT_GAUGE_DURATION,
    trumpTarget,
    GAUGE_CIRC,
  );
  const trumpVal = countUp(
    frame,
    LEFT_GAUGE_START,
    LEFT_GAUGE_START + LEFT_GAUGE_DURATION + 4,
    trumpTarget,
  );
  const trumpGlowIntensity = interpolate(
    frame,
    [
      LEFT_GAUGE_START + 30,
      LEFT_GAUGE_START + LEFT_GAUGE_DURATION,
      LEFT_GAUGE_START + LEFT_GAUGE_DURATION + 60,
    ],
    [0, 1, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const leftGaugeGlow = glowText(
    "trump",
    trumpGlowIntensity * pulse(frame, RIGHT_GAUGE_START, 0.18),
  );

  // 우측 게이지
  const compDash = gaugeFill(
    frame,
    RIGHT_GAUGE_START,
    RIGHT_GAUGE_DURATION,
    COMP_VAL,
    GAUGE_CIRC,
  );
  const compVal = countUp(
    frame,
    RIGHT_GAUGE_START,
    RIGHT_GAUGE_START + RIGHT_GAUGE_DURATION + 4,
    COMP_VAL,
  );

  // 그리드 셀 16개 (15 pots + "...")
  const cells = [...pots.slice(0, 15), "..."];

  // 우측 큰 카드 glow (Phase 4)
  const rightCardGlowI = interpolate(
    frame,
    [RIGHT_GLOW_START, RIGHT_GLOW_START + 30, RIGHT_GLOW_START + 120],
    [0, 0.5, 0.3],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <div style={{ width: "100%", height: "100%", position: "relative" }}>
      {/* ───── 좌측 (트럼프) ───── */}
      <Header
        x={LEFT_X}
        width={COL_W}
        text="트럼프"
        color={trump.base}
        weight={typography.weight.extrabold}
        startFrame={HEADER_LEFT_START}
        frame={frame}
      />
      <Subhead
        x={LEFT_X}
        width={COL_W}
        text="동시에 15개 팟"
        color={colors.text.primary}
        startFrame={SUBHEAD_LEFT_START}
        frame={frame}
      />

      {/* 좌측 4×4 그리드 */}
      <div
        style={{
          position: "absolute",
          left: LEFT_X + GRID_OFFSET_X,
          top: GRID_Y + GRID_OFFSET_Y,
          width: GRID_INNER_W,
          height: GRID_INNER_H,
          display: "grid",
          gridTemplateColumns: `repeat(${GRID_COLS}, ${CARD_W}px)`,
          gridAutoRows: `${CARD_H}px`,
          gap: CARD_GAP,
        }}
      >
        {cells.map((label, i) => (
          <PotCard
            key={i}
            text={label}
            startFrame={GRID_START + i * CARD_DELAY}
            fps={fps}
            frame={frame}
          />
        ))}
      </div>

      {/* 좌측 게이지 — fill 시작 시점에 등장 (idle 없음) */}
      <Gauge
        cx={LEFT_GAUGE_CX}
        accent={trump.base}
        dashOffset={trumpDash}
        value={trumpVal}
        unit={stat?.unit ?? "%+"}
        statName={stat?.name ?? "VPIP"}
        primary
        valueGlow={leftGaugeGlow}
        glowIntensity={trumpGlowIntensity}
        appearStart={LEFT_GAUGE_START}
        frame={frame}
      />

      {/* ───── 우측 (보통 대통령) ───── */}
      <Header
        x={RIGHT_X}
        width={COL_W}
        text={comparison?.label ?? "보통 대통령"}
        color={colors.text.secondary}
        weight={typography.weight.semibold}
        startFrame={HEADER_RIGHT_START}
        frame={frame}
      />
      <Subhead
        x={RIGHT_X}
        width={COL_W}
        text={`2~3개 핵심 의제`}
        color={colors.text.primary}
        startFrame={SUBHEAD_RIGHT_START}
        frame={frame}
      />

      {/* 우측 큰 카드 2개 (세로 가운데 정렬) */}
      <div
        style={{
          position: "absolute",
          left: RIGHT_X + (COL_W - BIG_CARD_W) / 2,
          top: GRID_Y + BIG_OFFSET_Y,
          width: BIG_CARD_W,
          height: BIG_TOTAL_H,
          display: "flex",
          flexDirection: "column",
          gap: BIG_CARD_GAP,
        }}
      >
        <BigCard
          text="핵심 의제 1"
          startFrame={RIGHT_CARD_1_START}
          fps={fps}
          frame={frame}
          glowI={rightCardGlowI}
          info={info}
        />
        <BigCard
          text="핵심 의제 2"
          startFrame={RIGHT_CARD_2_START}
          fps={fps}
          frame={frame}
          glowI={rightCardGlowI}
          info={info}
        />
      </div>

      {/* 우측 게이지 — fill 시작 시점에 등장 (idle 없음) */}
      <Gauge
        cx={RIGHT_GAUGE_CX}
        accent={colors.text.secondary}
        dashOffset={compDash}
        value={compVal}
        unit="%"
        statName="VPIP"
        primary={false}
        appearStart={RIGHT_GAUGE_START}
        frame={frame}
      />
    </div>
  );
};

/* ── 헤더 / 서브헤더 ── */

const Header: React.FC<{
  x: number;
  width: number;
  text: string;
  color: string;
  weight: number;
  startFrame: number;
  frame: number;
}> = ({ x, width, text, color, weight, startFrame, frame }) => {
  const localFrame = frame - startFrame;
  const opacity = interpolate(localFrame, [0, motion.duration.enter], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const ty = interpolate(localFrame, [0, motion.duration.enter], [12, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: HEADER_Y,
        width,
        textAlign: "center",
        fontSize: typography.size.caption,
        fontWeight: weight,
        color,
        letterSpacing: typography.letterSpacing.wide,
        opacity,
        transform: `translateY(${ty}px)`,
      }}
    >
      {text}
    </div>
  );
};

const Subhead: React.FC<{
  x: number;
  width: number;
  text: string;
  color: string;
  startFrame: number;
  frame: number;
}> = ({ x, width, text, color, startFrame, frame }) => {
  const localFrame = frame - startFrame;
  const opacity = interpolate(localFrame, [0, motion.duration.enter], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const ty = interpolate(localFrame, [0, motion.duration.enter], [12, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: SUBHEAD_Y,
        width,
        textAlign: "center",
        fontSize: typography.size.h2,
        fontWeight: typography.weight.semibold,
        color,
        opacity,
        transform: `translateY(${ty}px)`,
      }}
    >
      {text}
    </div>
  );
};

/* ── 좌측 그리드 카드 (떨어지면서 회전) ── */

const PotCard: React.FC<{
  text: string;
  startFrame: number;
  fps: number;
  frame: number;
}> = ({ text, startFrame, fps, frame }) => {
  const localFrame = frame - startFrame;
  const opacity = interpolate(localFrame, [0, 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const dy = spring({
    frame: localFrame,
    fps,
    from: -30,
    to: 0,
    config: motion.spring.bouncy,
  });
  const rot = spring({
    frame: localFrame,
    fps,
    from: -8,
    to: 0,
    config: motion.spring.bouncy,
  });
  return (
    <div
      style={{
        opacity,
        transform: `translateY(${dy}px) rotate(${rot}deg)`,
        backgroundColor: colors.bg.surface,
        border: `1px solid ${colors.border.subtle}`,
        borderRadius: radius.md,
        fontSize: typography.size.small,
        fontWeight: typography.weight.semibold,
        color: colors.text.primary,
        whiteSpace: "nowrap",
        textAlign: "center",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {text}
    </div>
  );
};

/* ── 우측 큰 카드 ── */

const BigCard: React.FC<{
  text: string;
  startFrame: number;
  fps: number;
  frame: number;
  glowI: number;
  info: { base: string; light: string; dim: string };
}> = ({ text, startFrame, fps, frame, glowI, info }) => {
  const anim = riseAndScale(frame, startFrame, fps);
  return (
    <div
      style={{
        flex: 1,
        opacity: anim.opacity,
        transform: `translateY(${anim.y}px) scale(${anim.scale})`,
        backgroundColor: colors.bg.surface,
        border: `1px solid ${colors.border.default}`,
        borderRadius: radius.lg,
        fontSize: typography.size.h2,
        fontWeight: typography.weight.semibold,
        color: colors.text.primary,
        textAlign: "center",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        filter: glowDropShadow("info", glowI),
        boxShadow: glowI > 0 ? `inset 0 0 0 1px ${info.dim}` : undefined,
      }}
    >
      {text}
    </div>
  );
};

/* ── 게이지 ── */

const Gauge: React.FC<{
  cx: number;
  accent: string;
  dashOffset: number;
  value: number;
  unit: string;
  statName: string;
  primary: boolean;
  valueGlow?: string;
  glowIntensity?: number;
  appearStart: number;
  frame: number;
}> = ({
  cx,
  accent,
  dashOffset,
  value,
  unit,
  statName,
  primary,
  valueGlow,
  glowIntensity,
  appearStart,
  frame,
}) => {
  const boxLeft = cx - GAUGE_BOX / 2;
  const boxTop = GAUGE_CY - GAUGE_BOX / 2;
  // 등장 시점 전엔 완전 숨김. 시작 시점에 짧게(2프레임) 페이드인 — fill과 함께 등장
  const gaugeOpacity = interpolate(
    frame,
    [appearStart - 2, appearStart],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  return (
    <>
      <svg
        width={GAUGE_BOX}
        height={GAUGE_BOX}
        style={{
          position: "absolute",
          left: boxLeft,
          top: boxTop,
          opacity: gaugeOpacity,
          filter:
            primary && glowIntensity !== undefined
              ? glowDropShadow("trump", glowIntensity * 0.6)
              : undefined,
        }}
      >
        <circle
          cx={GAUGE_BOX / 2}
          cy={GAUGE_BOX / 2}
          r={GAUGE_R}
          fill="none"
          stroke={colors.bg.elevated}
          strokeWidth={GAUGE_STROKE}
        />
        <circle
          cx={GAUGE_BOX / 2}
          cy={GAUGE_BOX / 2}
          r={GAUGE_R}
          fill="none"
          stroke={accent}
          strokeWidth={GAUGE_STROKE}
          strokeLinecap="round"
          strokeDasharray={GAUGE_CIRC}
          strokeDashoffset={dashOffset}
          transform={`rotate(-90 ${GAUGE_BOX / 2} ${GAUGE_BOX / 2})`}
          opacity={primary ? 1 : 0.55}
        />
      </svg>
      <div
        style={{
          position: "absolute",
          left: boxLeft,
          top: boxTop,
          width: GAUGE_BOX,
          height: GAUGE_BOX,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 2,
          pointerEvents: "none",
          opacity: gaugeOpacity,
        }}
      >
        <div
          style={{
            fontSize: 56,
            fontWeight: typography.weight.extrabold,
            color: primary ? colors.text.primary : colors.text.secondary,
            lineHeight: 1,
            textShadow: valueGlow,
          }}
        >
          {value}
          {unit}
        </div>
        <div
          style={{
            fontSize: 24,
            fontWeight: typography.weight.semibold,
            color: accent,
            letterSpacing: typography.letterSpacing.wide,
          }}
        >
          {statName}
        </div>
      </div>
    </>
  );
};
