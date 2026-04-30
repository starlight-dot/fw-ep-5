import React from "react";
import {
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  colors,
  getAccent,
  glowDropShadow,
  glowText,
  motion,
  spacing,
  typography,
} from "../../design/tokens";
import { pulse, stackDrop, riseAndScale } from "../../utils/dynamics";
import { fontFamily } from "../../Root";
import type { VisualProps } from "./types";

interface ContrastStack {
  label: string;
  height: number;
}

interface ChipStackHeroData {
  figureLabel?: string;
  figureRole?: string;
  contrastStacks?: ContrastStack[];
  verdict?: string;
}

const TRUMP_CHIPS = 18;
const CHIP_RX = 60;
const CHIP_RY = 11;
const CHIP_SPACING = 20;

// 우측 칩스택 배치: 좌2(G7,EU) + 중앙(TRUMP) + 우2(한국,동남아)
// contrastIdx: visualData.contrastStacks 인덱스 (TRUMP는 -1)
const STACKS = [
  { dx: -240, chips: 8, isTrump: false, contrastIdx: 0 },
  { dx: -120, chips: 4, isTrump: false, contrastIdx: 1 },
  { dx: 0, chips: TRUMP_CHIPS, isTrump: true, contrastIdx: -1 },
  { dx: 120, chips: 3, isTrump: false, contrastIdx: 2 },
  { dx: 240, chips: 1, isTrump: false, contrastIdx: 3 },
];

const SVG_W = 600;
const SVG_H = 540; // 라벨 공간 확보 (was 480)
const CENTER_X = SVG_W / 2;
const BASELINE_Y = 450;
// 모든 라벨 같은 y에 정렬 (가장 작은 칩탑의 바닥 칩 + 30px 아래)
const LABEL_Y = BASELINE_Y + 36;

// 페이즈 타이밍
const IMG_START = 0;
const LABEL_START = 30;
const CONTRAST_START = 60;
const TRUMP_CHIP_START = 60 + 4 * 8;
const TRUMP_GLOW_START = TRUMP_CHIP_START + TRUMP_CHIPS * 3 + 6;
const STACK_LABEL_START = TRUMP_GLOW_START + 10;
const VERDICT_START = 150;

export const ChipStackHero: React.FC<VisualProps<ChipStackHeroData>> = ({
  visualData,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const trump = getAccent("trump");

  const figureLabel = visualData?.figureLabel ?? "도널드 트럼프";
  const figureRole = visualData?.figureRole ?? "미국 대통령";
  const verdict = visualData?.verdict ?? "전형적인 빅스택 LAG";
  const contrastStacks = visualData?.contrastStacks ?? [];

  const imgScale = spring({
    frame: frame - IMG_START,
    fps,
    from: 0.95,
    to: 1,
    config: motion.spring.soft,
  });
  const imgOpacity = interpolate(frame, [IMG_START, IMG_START + 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const imgGlowOpacity = interpolate(frame, [15, 30], [0, 0.6], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const labelOpacity = interpolate(
    frame,
    [LABEL_START, LABEL_START + motion.duration.enter],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const labelY = interpolate(
    frame,
    [LABEL_START, LABEL_START + motion.duration.enter],
    [10, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const roleOpacity = interpolate(
    frame,
    [LABEL_START + 3, LABEL_START + 3 + motion.duration.enter],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const trumpGlowI = interpolate(
    frame,
    [TRUMP_GLOW_START, TRUMP_GLOW_START + 20],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const glowPulseVal = pulse(frame, TRUMP_GLOW_START + 20, 0.15);

  const verdictAnim = riseAndScale(frame, VERDICT_START, fps);
  const verdictGlowI = interpolate(
    frame,
    [VERDICT_START + 5, VERDICT_START + 25],
    [0, 0.7],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const imgPulse = frame >= 180 ? pulse(frame, 180, 0.02) : 1;
  const chipGlowPulse = frame >= 180 ? pulse(frame, 180, 0.1) : glowPulseVal;
  const verdictGlowPulse = frame >= 180 ? pulse(frame, 180, 0.08) : 1;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        padding: `0 ${spacing.lg}px`,
        gap: spacing.xl,
      }}
    >
      {/* 좌측 45%: 트럼프 이미지 + 라벨 */}
      <div
        style={{
          width: "45%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: spacing.md,
        }}
      >
        <div
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Img
            src={staticFile("트럼프.png")}
            style={{
              width: 720,
              height: "auto",
              objectFit: "contain",
              opacity: imgOpacity,
              transform: `scale(${imgScale * imgPulse})`,
              filter: glowDropShadow("trump", imgGlowOpacity),
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              height: 120,
              background: `linear-gradient(180deg, transparent, ${colors.bg.base})`,
              pointerEvents: "none",
            }}
          />
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: spacing.xs,
          }}
        >
          <div
            style={{
              fontFamily,
              fontSize: typography.size.h1,
              fontWeight: typography.weight.extrabold,
              color: colors.text.primary,
              opacity: labelOpacity,
              transform: `translateY(${labelY}px)`,
            }}
          >
            {figureLabel}
          </div>
          <div
            style={{
              fontFamily,
              fontSize: typography.size.caption,
              fontWeight: typography.weight.semibold,
              color: colors.text.secondary,
              letterSpacing: typography.letterSpacing.wide,
              opacity: roleOpacity,
            }}
          >
            {figureRole}
          </div>
        </div>
      </div>

      {/* 우측 55%: 칩스택 + 진단 텍스트 */}
      <div
        style={{
          width: "55%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: spacing.lg,
        }}
      >
        <svg
          viewBox={`0 0 ${SVG_W} ${SVG_H}`}
          width="100%"
          height={SVG_H}
          preserveAspectRatio="xMidYMax meet"
          style={{ flexShrink: 0 }}
        >
          {STACKS.map((s, si) => {
            const stackStart = s.isTrump
              ? TRUMP_CHIP_START
              : CONTRAST_START + si * 8;
            const label = s.isTrump
              ? "트럼프"
              : contrastStacks[s.contrastIdx]?.label ?? "";
            const labelStart = s.isTrump
              ? STACK_LABEL_START
              : CONTRAST_START + si * 8 + s.chips * 3 + 6;
            return (
              <ChipStack
                key={si}
                cx={CENTER_X + s.dx}
                baselineY={BASELINE_Y}
                chips={s.chips}
                isTrump={s.isTrump}
                startFrame={stackStart}
                glowIntensity={
                  s.isTrump ? trumpGlowI * chipGlowPulse : 0
                }
                fps={fps}
                frame={frame}
                label={label}
                labelStart={labelStart}
              />
            );
          })}
        </svg>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: spacing.sm,
          }}
        >
          <div
            style={{
              fontFamily,
              fontSize: typography.size.h2,
              fontWeight: typography.weight.semibold,
              color: trump.base,
              textShadow: glowText("trump", verdictGlowI * verdictGlowPulse),
              opacity: verdictAnim.opacity,
              transform: `translateY(${verdictAnim.y}px) scale(${verdictAnim.scale})`,
            }}
          >
            {verdict}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ── 칩 스택 + 라벨 서브 컴포넌트 ── */

const ChipStack: React.FC<{
  cx: number;
  baselineY: number;
  chips: number;
  isTrump: boolean;
  startFrame: number;
  glowIntensity: number;
  fps: number;
  frame: number;
  label: string;
  labelStart: number;
}> = ({
  cx,
  baselineY,
  chips,
  isTrump,
  startFrame,
  glowIntensity,
  fps,
  frame,
  label,
  labelStart,
}) => {
  const trump = getAccent("trump");
  const baseColor = isTrump ? trump.base : colors.text.muted;
  const lightColor = isTrump ? trump.light : colors.bg.elevated;

  const labelOpacity = interpolate(frame, [labelStart, labelStart + 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <g>
      <g
        style={
          isTrump
            ? { filter: glowDropShadow("trump", glowIntensity) }
            : undefined
        }
      >
        {Array.from({ length: chips }).map((_, i) => {
          const cy = baselineY - i * CHIP_SPACING - CHIP_RY;
          const drop = stackDrop(frame, startFrame, i, fps);
          return (
            <Chip
              key={i}
              cx={cx}
              cy={cy}
              base={baseColor}
              light={lightColor}
              offsetY={drop.y}
              opacity={drop.opacity * (isTrump ? 1 : 0.7)}
            />
          );
        })}
      </g>
      <text
        x={cx}
        y={LABEL_Y}
        textAnchor="middle"
        opacity={labelOpacity}
        style={{
          fontFamily,
          fontSize: 28,
          fontWeight: isTrump ? 800 : 400,
          fill: isTrump ? trump.base : colors.text.muted,
          letterSpacing: isTrump ? "0.05em" : "normal",
        }}
      >
        {label}
      </text>
    </g>
  );
};

const Chip: React.FC<{
  cx: number;
  cy: number;
  base: string;
  light: string;
  offsetY: number;
  opacity: number;
}> = ({ cx, cy, base, light, offsetY, opacity }) => (
  <g transform={`translate(0 ${offsetY})`}>
    <ellipse
      cx={cx}
      cy={cy}
      rx={CHIP_RX}
      ry={CHIP_RY}
      fill={base}
      stroke={light}
      strokeWidth={2}
      opacity={opacity}
    />
    <ellipse
      cx={cx}
      cy={cy - 2}
      rx={CHIP_RX - 8}
      ry={CHIP_RY - 4}
      fill={light}
      opacity={opacity * 0.5}
    />
  </g>
);
