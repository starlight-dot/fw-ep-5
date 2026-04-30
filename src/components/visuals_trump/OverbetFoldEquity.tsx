import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import {
  accentRgba,
  colors,
  getAccent,
  glowDropShadow,
  glowText,
  typography,
} from "../../design/tokens";
import {
  charStagger,
  countUp,
  pulse,
  riseAndScale,
  stackDrop,
  subtleSway,
} from "../../utils/dynamics";
import type { VisualProps } from "./types";

interface OverbetData {
  potSize?: number;
  betSize?: number;
  betPercent?: number;
  exampleNumber?: string;
  exampleLabel?: string;
  result?: string;
  trigger?: string;
}

// visual area: 1760 × 740 (component coords). 화면 좌표 = component + (80, 280)
const VIEW_W = 1760;
const VIEW_H = 740;

// ───── Phase 타이밍 (30fps) ─────
//   Phase 1: 0~10s    (0~300f)   저울 + 압도적 베팅
//   Phase 2: 10~20s   (300~600f) 상대의 혼란
//   Phase 3: 20~28s   (600~840f) FOLD EQUITY 임팩트
const PH1_END = 300;
const PH2_START = 300;
const PH2_END = 600;
const PH3_START = 600;

// ───── 저울 형상 (Phase 1) ─────
// 저울 회전 중심 = 받침대 꼭짓점 (component 좌표)
const PIVOT_X = VIEW_W / 2; // 880
const PIVOT_Y = 460;
const BAR_W = 1200;
const BAR_H = 20;
const PLATE_OFFSET_X = 480;
// 우측이 무겁게 → 시계방향 22° 회전
const SEESAW_TILT = 22;

// 칩 사이즈
const SMALL_CHIP_RX = 30;
const SMALL_CHIP_RY = 6;
const SMALL_CHIP_PER = 13;
const BIG_CHIP_RX = 40;
const BIG_CHIP_RY = 7;
const BIG_CHIP_PER = 11; // 22칩 × 11 = 242 stack height — visual area 안에 안전하게 수납

export const OverbetFoldEquity: React.FC<VisualProps<OverbetData>> = ({
  visualData,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const betPercent = visualData?.betPercent ?? 150;
  const trigger = visualData?.trigger ?? "이건 미친 짓이야";
  const result = visualData?.result ?? "폴드 에쿼티 발생";

  const trump = getAccent("trump");
  const chip = getAccent("chip");

  // ───── Phase 1: 저울 ─────
  const pedestalAnim = riseAndScale(frame, 8, fps);

  const barProgress = spring({
    frame: frame - 30,
    fps,
    from: 0,
    to: 1,
    config: { damping: 16, mass: 0.7, stiffness: 140 },
  });

  // 저울 기울어짐 (BET 칩 다 쌓인 시점부터 - 22칩×4f + 80 ≈ 168, 시작 180)
  const tiltSpring = spring({
    frame: frame - 180,
    fps,
    from: 0,
    to: 1,
    config: { damping: 14, mass: 0.9, stiffness: 100 },
  });
  const seesawAngle = interpolate(tiltSpring, [0, 1], [0, SEESAW_TILT]);

  // "150%" 우측 위 임팩트
  const heroAnim = riseAndScale(frame, 200, fps);
  const heroNumber = countUp(frame, 200, 240, betPercent);
  const heroGlow = interpolate(frame, [220, 260], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 상단 라벨 / 접시 라벨 등장
  const topCaptionOpacity = interpolate(frame, [60, 80], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // 접시 라벨은 칩 다 쌓이고 살짝 후
  const plateLabelOpacity = interpolate(frame, [170, 200], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Phase 1 페이드 아웃 (1 → 0.2 → 0)
  const phase1Opacity = interpolate(
    frame,
    [PH1_END - 30, PH2_START + 30],
    [1, 0.2],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const phase1Final = interpolate(
    frame,
    [PH2_END - 30, PH3_START],
    [phase1Opacity, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  // ───── Phase 2: 따옴표 + 카드 ─────
  const phase2Opacity = interpolate(
    frame,
    [PH2_START, PH2_START + 25, PH2_END - 30, PH3_START],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const quoteWobble = pulse(frame, PH2_START + 25, 0.06);
  const quoteShake = subtleSway(frame, PH2_START + 25, 0.6, 0.18);
  const triggerOpacity = interpolate(
    frame,
    [PH2_START + 12, PH2_START + 35],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  const cardSpring = spring({
    frame: frame - (PH2_START + 90),
    fps,
    from: 0,
    to: 1,
    config: { damping: 12, mass: 0.7, stiffness: 160 },
  });
  const questionSway = subtleSway(frame, PH2_START + 110, 4, 0.2);
  const questionScale = pulse(frame, PH2_START + 110, 0.08);

  // ───── Phase 3: FOLD EQUITY ─────
  const phase3Opacity = interpolate(
    frame,
    [PH3_START, PH3_START + 20],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const vignetteOpacity = interpolate(
    frame,
    [PH3_START - 10, PH3_START + 30],
    [0, 0.55],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const feLetters = "FOLD EQUITY".split("");
  const feStartFrame = PH3_START + 30;
  const feSettleFrame = feStartFrame + feLetters.length * 8;
  const feGlow = interpolate(
    frame,
    [feSettleFrame, feSettleFrame + 30],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const feBurst = pulse(frame, feSettleFrame, 0.08);

  const arrowStart = feSettleFrame + 20;
  const arrowDraw = interpolate(
    frame,
    [arrowStart, arrowStart + 30],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const resultOpacity = interpolate(
    frame,
    [arrowStart + 25, arrowStart + 55],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* ═══════════════════ Phase 1: 저울 ═══════════════════ */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: phase1Final,
        }}
      >
        <svg
          width="100%"
          height="100%"
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          preserveAspectRatio="xMidYMid meet"
          style={{ position: "absolute", inset: 0 }}
        >
          <defs>
            <linearGradient id="ofe-bar" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={colors.text.muted} />
              <stop offset="50%" stopColor={colors.text.secondary} />
              <stop offset="100%" stopColor={trump.base} />
            </linearGradient>
            <linearGradient id="ofe-bigchip" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={trump.light} />
              <stop offset="100%" stopColor={trump.base} />
            </linearGradient>
          </defs>

          {/* 받침대 (삼각형 + 베이스) */}
          <g
            opacity={pedestalAnim.opacity}
            transform={`translate(0 ${pedestalAnim.y})`}
          >
            <polygon
              points={`${PIVOT_X - 80},${PIVOT_Y + 180} ${PIVOT_X + 80},${PIVOT_Y + 180} ${PIVOT_X},${PIVOT_Y - 8}`}
              fill={colors.accent.warning}
              stroke={colors.accent.warningLight}
              strokeWidth={3}
              style={{ filter: glowDropShadow("warning", 0.6) }}
            />
            <rect
              x={PIVOT_X - 110}
              y={PIVOT_Y + 180}
              width={220}
              height={14}
              rx={4}
              fill={colors.accent.warningLight}
            />
          </g>

          {/* 저울 회전 그룹 (막대 + 접시 + 칩 + 라벨) */}
          <g
            transform={`rotate(${seesawAngle} ${PIVOT_X} ${PIVOT_Y})`}
            opacity={barProgress}
          >
            {/* 막대 */}
            <rect
              x={PIVOT_X - BAR_W / 2}
              y={PIVOT_Y - BAR_H / 2}
              width={BAR_W}
              height={BAR_H}
              rx={BAR_H / 2}
              fill="url(#ofe-bar)"
              stroke={colors.border.strong}
              strokeWidth={1}
            />

            {/* ── 좌측: POT ── */}
            <g>
              <line
                x1={PIVOT_X - PLATE_OFFSET_X}
                y1={PIVOT_Y - BAR_H / 2}
                x2={PIVOT_X - PLATE_OFFSET_X}
                y2={PIVOT_Y - 20}
                stroke={colors.text.muted}
                strokeWidth={2}
              />
              <ellipse
                cx={PIVOT_X - PLATE_OFFSET_X}
                cy={PIVOT_Y - 20}
                rx={130}
                ry={10}
                fill={colors.bg.elevated}
                stroke={colors.text.muted}
                strokeWidth={2}
              />
              {Array.from({ length: 5 }).map((_, i) => {
                const cy = PIVOT_Y - 20 - SMALL_CHIP_RY - i * SMALL_CHIP_PER;
                const drop = stackDrop(frame, 50, i, fps);
                return (
                  <ellipse
                    key={`pot-${i}`}
                    cx={PIVOT_X - PLATE_OFFSET_X}
                    cy={cy + drop.y * 0.3}
                    rx={SMALL_CHIP_RX}
                    ry={SMALL_CHIP_RY}
                    fill={colors.text.muted}
                    stroke={colors.bg.elevated}
                    strokeWidth={1.4}
                    opacity={drop.opacity * 0.85}
                  />
                );
              })}
              {/* POT 100 라벨 (칩 위) */}
              <text
                x={PIVOT_X - PLATE_OFFSET_X}
                y={350}
                textAnchor="middle"
                fontSize={typography.size.h2}
                fontWeight={typography.weight.semibold}
                fill={colors.text.secondary}
                letterSpacing="0.08em"
                opacity={plateLabelOpacity}
              >
                POT 100
              </text>
            </g>

            {/* ── 우측: BET ── */}
            <g>
              <line
                x1={PIVOT_X + PLATE_OFFSET_X}
                y1={PIVOT_Y - BAR_H / 2}
                x2={PIVOT_X + PLATE_OFFSET_X}
                y2={PIVOT_Y - 24}
                stroke={trump.base}
                strokeWidth={2}
              />
              <ellipse
                cx={PIVOT_X + PLATE_OFFSET_X}
                cy={PIVOT_Y - 24}
                rx={170}
                ry={12}
                fill={colors.bg.elevated}
                stroke={trump.base}
                strokeWidth={2}
              />
              <g style={{ filter: glowDropShadow("trump", 0.7) }}>
                {Array.from({ length: 22 }).map((_, i) => {
                  const cy = PIVOT_Y - 24 - BIG_CHIP_RY - i * BIG_CHIP_PER;
                  const drop = stackDrop(frame, 80, i, fps);
                  return (
                    <g key={`bet-${i}`}>
                      <ellipse
                        cx={PIVOT_X + PLATE_OFFSET_X}
                        cy={cy + drop.y * 0.25}
                        rx={BIG_CHIP_RX}
                        ry={BIG_CHIP_RY}
                        fill="url(#ofe-bigchip)"
                        stroke={trump.light}
                        strokeWidth={1.5}
                        opacity={drop.opacity}
                      />
                      <ellipse
                        cx={PIVOT_X + PLATE_OFFSET_X}
                        cy={cy - 2 + drop.y * 0.25}
                        rx={BIG_CHIP_RX - 8}
                        ry={BIG_CHIP_RY - 4}
                        fill={trump.light}
                        opacity={drop.opacity * 0.4}
                      />
                    </g>
                  );
                })}
              </g>
              {/* BET 150 라벨 (칩 위, h1) */}
              <text
                x={PIVOT_X + PLATE_OFFSET_X}
                y={140}
                textAnchor="middle"
                fontSize={typography.size.h1}
                fontWeight={typography.weight.extrabold}
                fill={trump.base}
                letterSpacing="0.03em"
                opacity={plateLabelOpacity}
                style={{ filter: glowDropShadow("trump", 0.6 * plateLabelOpacity) }}
              >
                BET 150
              </text>
              {/* 관세 25% (BET 라벨 아래, caption) */}
              <text
                x={PIVOT_X + PLATE_OFFSET_X}
                y={178}
                textAnchor="middle"
                fontSize={typography.size.caption}
                fontWeight={typography.weight.semibold}
                fill={colors.text.secondary}
                letterSpacing="0.05em"
                opacity={plateLabelOpacity}
              >
                관세 25%
              </text>
            </g>
          </g>
        </svg>

        {/* 우측 상단 큰 "150%" */}
        <div
          style={{
            position: "absolute",
            top: 90,
            left: PIVOT_X + 160,
            width: 480,
            textAlign: "center",
            opacity: heroAnim.opacity,
            transform: `translateY(${heroAnim.y}px) scale(${heroAnim.scale})`,
            fontSize: typography.size.hero,
            fontWeight: typography.weight.extrabold,
            color: trump.base,
            textShadow: glowText("trump", heroGlow * pulse(frame, 260, 0.15)),
            lineHeight: 1,
            letterSpacing: typography.letterSpacing.tight,
          }}
        >
          {heroNumber}%
        </div>
      </div>

      {/* ═══════════════════ Phase 2: 혼란 ═══════════════════ */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: phase2Opacity,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 40,
        }}
      >
        {/* 카드 2장 + 가운데 ? */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 80,
            opacity: cardSpring,
            transform: `translateY(${(1 - cardSpring) * 30}px)`,
          }}
        >
          <CardBack tilt={-8} />
          <div
            style={{
              fontSize: typography.size.hero,
              fontWeight: typography.weight.extrabold,
              color: trump.base,
              transform: `rotate(${questionSway}deg) scale(${questionScale})`,
              textShadow: glowText("trump", 0.8),
              lineHeight: 1,
            }}
          >
            ?
          </div>
          <CardBack tilt={8} />
        </div>

        <div
          style={{
            opacity: interpolate(
              frame,
              [PH2_START + 130, PH2_START + 160],
              [0, 1],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
            ),
            fontSize: typography.size.h2,
            fontWeight: typography.weight.semibold,
            color: colors.text.primary,
            letterSpacing: typography.letterSpacing.normal,
          }}
        >
          블러프? 밸류?
        </div>
      </div>

      {/* ═══════════════════ Phase 3: FOLD EQUITY ═══════════════════ */}
      {/* 비네팅 (전체 어두워짐) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background: `radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,${vignetteOpacity}) 100%)`,
        }}
      />

      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: phase3Opacity,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 40,
        }}
      >
        {/* 빛 번짐 */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(ellipse at center, ${accentRgba("chip", 0.18 * feGlow)} 0%, transparent 55%)`,
            transform: `scale(${feBurst})`,
            pointerEvents: "none",
          }}
        />

        {/* "이건 미친 짓이야" — FOLD EQUITY 위에 먼저 등장 */}
        <div
          style={{
            opacity: interpolate(
              frame,
              [PH3_START, PH3_START + 30],
              [0, 1],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
            ),
            fontSize: typography.size.h1,
            fontWeight: typography.weight.extrabold,
            color: colors.text.primary,
            fontStyle: "italic",
            letterSpacing: typography.letterSpacing.tight,
            textShadow: glowText("trump", 0.5),
          }}
        >
          “{trigger}”
        </div>

        {/* "= FOLD EQUITY" (글자 stagger) */}
        <div
          style={{
            display: "flex",
            fontSize: typography.size.hero,
            fontWeight: typography.weight.extrabold,
            color: chip.base,
            letterSpacing: "0.06em",
            textShadow: glowText("chip", feGlow * feBurst),
            transform: `scale(${feBurst})`,
            lineHeight: 1,
          }}
        >
          {"= FOLD EQUITY".split("").map((ch, i) => {
            const a = charStagger(frame, feStartFrame, i, 8, fps);
            return (
              <span
                key={i}
                style={{
                  display: "inline-block",
                  opacity: a.opacity,
                  transform: `scale(${a.scale})`,
                  width: ch === " " ? 36 : "auto",
                }}
              >
                {ch === " " ? " " : ch}
              </span>
            );
          })}
        </div>

        {/* (화살표 + 결과 텍스트 제거) */}

        <div
          style={{
            display: "none",
            opacity: resultOpacity,
            fontSize: typography.size.h2,
            fontWeight: typography.weight.semibold,
            color: chip.base,
            letterSpacing: typography.letterSpacing.normal,
            textShadow: glowText("chip", 0.5 * resultOpacity),
          }}
        >
          {result}
        </div>
      </div>
    </div>
  );
};

const CardBack: React.FC<{ tilt: number }> = ({ tilt }) => {
  const trump = getAccent("trump");
  return (
    <svg
      width={140}
      height={200}
      viewBox="0 0 140 200"
      style={{ transform: `rotate(${tilt}deg)`, filter: "drop-shadow(0 8px 20px rgba(0,0,0,0.5))" }}
    >
      <rect
        x={4}
        y={4}
        width={132}
        height={192}
        rx={12}
        fill={colors.bg.elevated}
        stroke={trump.base}
        strokeWidth={3}
      />
      <rect
        x={14}
        y={14}
        width={112}
        height={172}
        rx={8}
        fill="none"
        stroke={trump.dim}
        strokeWidth={2}
      />
      {[0, 1, 2].map((row) =>
        [0, 1].map((col) => (
          <polygon
            key={`d-${row}-${col}`}
            points={`${40 + col * 40},${40 + row * 50} ${56 + col * 40},${56 + row * 50} ${40 + col * 40},${72 + row * 50} ${24 + col * 40},${56 + row * 50}`}
            fill={trump.dim}
            stroke={trump.base}
            strokeWidth={1}
            opacity={0.7}
          />
        )),
      )}
    </svg>
  );
};
