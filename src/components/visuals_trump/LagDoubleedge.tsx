import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import {
  accentRgba,
  colors,
  getAccent,
  glowText,
  spacing,
  typography,
} from "../../design/tokens";
import { charStagger, pulse, subtleSway } from "../../utils/dynamics";
import type { VisualProps } from "./types";

interface LagDoubleedgeData {
  leftEdge?: string;
  rightEdge?: string;
  leadIn?: string;
  answer?: string;
}

// ── 좌표 (component visual area 1760×740 기준) ──
const VIEW_W = 1760;
const VIEW_H = 740;

// 검
const SWORD_W = 1400;
const SWORD_CX = 880;
const SWORD_CY = 280;
const LEFT_TIP_X = SWORD_CX - SWORD_W / 2; // 180
const RIGHT_TIP_X = SWORD_CX + SWORD_W / 2; // 1580
const GUARD_W = 100;
const GUARD_H = 80;
const GUARD_LEFT = SWORD_CX - GUARD_W / 2; // 830
const GUARD_RIGHT = SWORD_CX + GUARD_W / 2; // 930

// 라벨 위치 (검 끝 위)
const LABEL_BIG_Y = 180;

// 하단 강조 문구 (화살표 제거 후 자리 차지)
const BOTTOM_Y = 480;

// 페이즈 타이밍
const HANDLE_START = 0;
const BLADE_START = 8;
const BLADE_DURATION = 30;
const LABEL_START = 38;
const LEADIN_START = 220;
const ANSWER_START = 280;

export const LagDoubleedge: React.FC<VisualProps<LagDoubleedgeData>> = ({
  visualData,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const leftEdge = visualData?.leftEdge ?? "";
  const rightEdge = visualData?.rightEdge ?? "";
  const leadIn = visualData?.leadIn ?? "";
  const answer = visualData?.answer ?? "";

  const chip = getAccent("chip");
  const trump = getAccent("trump");

  // 손잡이 등장
  const handleScale = spring({
    frame: frame - HANDLE_START,
    fps,
    from: 0,
    to: 1,
    config: { damping: 12, mass: 0.5, stiffness: 200 },
  });
  const handleOpacity = interpolate(
    frame,
    [HANDLE_START, HANDLE_START + 12],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  // 칼날 양쪽으로 늘어남
  const bladeProgress = interpolate(
    frame,
    [BLADE_START, BLADE_START + BLADE_DURATION],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  // 미세한 흔들림
  const swayDeg = subtleSway(frame, BLADE_START + BLADE_DURATION + 5, 0.8, 0.04);

  // 칼끝 라벨 등장
  const labelOpacity = interpolate(
    frame,
    [LABEL_START, LABEL_START + 16],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const labelTy = interpolate(frame, [LABEL_START, LABEL_START + 16], [20, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 하단 leadIn 등장 (riseAndScale 비슷한 효과 직접)
  const leadInOpacity = interpolate(
    frame,
    [LEADIN_START, LEADIN_START + 16],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const leadInTy = interpolate(frame, [LEADIN_START, LEADIN_START + 16], [20, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // "빅스택" — char stagger + glow + pulse
  const answerGlowI = interpolate(
    frame,
    [ANSWER_START + 10, ANSWER_START + 28],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const answerPulse = pulse(frame, ANSWER_START + 28, 0.12);
  const answerShadow = glowText("chip", answerGlowI * answerPulse);

  // 하단 chip 글로우 (빅스택 등장 후)
  const bottomGlowOp = interpolate(
    frame,
    [ANSWER_START + 5, ANSWER_START + 30],
    [0, 0.18],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  // 검 뒤 배경 글로우
  const bgGlowOp = interpolate(
    frame,
    [BLADE_START, BLADE_START + BLADE_DURATION],
    [0, 0.22],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <div style={{ width: "100%", height: "100%", position: "relative" }}>
      {/* 하단 chip 글로우 */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 160,
          pointerEvents: "none",
          background: `linear-gradient(180deg, transparent, ${accentRgba(
            "chip",
            bottomGlowOp,
          )})`,
        }}
      />

      <svg
        width="100%"
        height="100%"
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        preserveAspectRatio="xMidYMid meet"
        style={{ position: "absolute", inset: 0 }}
      >
        <defs>
          <linearGradient id="ledge-bg-glow" x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor={chip.base} stopOpacity={0} />
            <stop offset="20%" stopColor={chip.base} stopOpacity={1} />
            <stop offset="50%" stopColor="#ffffff" stopOpacity={0.4} />
            <stop offset="80%" stopColor={trump.base} stopOpacity={1} />
            <stop offset="100%" stopColor={trump.base} stopOpacity={0} />
          </linearGradient>

          <linearGradient id="ledge-blade-l" x1="100%" y1="50%" x2="0%" y2="50%">
            <stop offset="0%" stopColor={chip.light} stopOpacity={1} />
            <stop offset="40%" stopColor={chip.base} stopOpacity={1} />
            <stop offset="100%" stopColor={chip.base} stopOpacity={0.4} />
          </linearGradient>
          <linearGradient id="ledge-blade-r" x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor={trump.light} stopOpacity={1} />
            <stop offset="40%" stopColor={trump.base} stopOpacity={1} />
            <stop offset="100%" stopColor={trump.base} stopOpacity={0.4} />
          </linearGradient>

          <linearGradient id="ledge-hilt" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={colors.accent.warningLight} />
            <stop offset="50%" stopColor={colors.accent.warning} />
            <stop offset="100%" stopColor="#7c4a0a" />
          </linearGradient>

          <clipPath id="ledge-blade-l-clip">
            <path
              d={`M ${GUARD_LEFT},${SWORD_CY - 18}
                  C ${GUARD_LEFT - 250},${SWORD_CY - 30} ${LEFT_TIP_X + 200},${SWORD_CY - 14} ${LEFT_TIP_X},${SWORD_CY}
                  C ${LEFT_TIP_X + 200},${SWORD_CY + 14} ${GUARD_LEFT - 250},${SWORD_CY + 30} ${GUARD_LEFT},${SWORD_CY + 18}
                  Z`}
            />
          </clipPath>
          <clipPath id="ledge-blade-r-clip">
            <path
              d={`M ${GUARD_RIGHT},${SWORD_CY - 18}
                  C ${GUARD_RIGHT + 250},${SWORD_CY - 30} ${RIGHT_TIP_X - 200},${SWORD_CY - 14} ${RIGHT_TIP_X},${SWORD_CY}
                  C ${RIGHT_TIP_X - 200},${SWORD_CY + 14} ${GUARD_RIGHT + 250},${SWORD_CY + 30} ${GUARD_RIGHT},${SWORD_CY + 18}
                  Z`}
            />
          </clipPath>
        </defs>

        <ellipse
          cx={SWORD_CX}
          cy={SWORD_CY}
          rx={800}
          ry={50}
          fill="url(#ledge-bg-glow)"
          opacity={bgGlowOp}
        />

        <g transform={`rotate(${swayDeg} ${SWORD_CX} ${SWORD_CY})`}>
          {/* 좌측 칼날 */}
          <g
            transform={`translate(${GUARD_LEFT} 0) scale(${bladeProgress} 1) translate(${-GUARD_LEFT} 0)`}
          >
            <path
              d={`M ${GUARD_LEFT},${SWORD_CY - 18}
                  C ${GUARD_LEFT - 250},${SWORD_CY - 30} ${LEFT_TIP_X + 200},${SWORD_CY - 14} ${LEFT_TIP_X},${SWORD_CY}
                  C ${LEFT_TIP_X + 200},${SWORD_CY + 14} ${GUARD_LEFT - 250},${SWORD_CY + 30} ${GUARD_LEFT},${SWORD_CY + 18}
                  Z`}
              fill="url(#ledge-blade-l)"
              stroke={chip.light}
              strokeWidth={1.5}
            />
            <path
              d={`M ${GUARD_LEFT - 20},${SWORD_CY - 12}
                  C ${GUARD_LEFT - 250},${SWORD_CY - 22} ${LEFT_TIP_X + 250},${SWORD_CY - 8} ${LEFT_TIP_X + 30},${SWORD_CY - 2}`}
              stroke="#ffffff"
              strokeWidth={2}
              fill="none"
              opacity={0.4}
              clipPath="url(#ledge-blade-l-clip)"
            />
          </g>

          {/* 우측 칼날 */}
          <g
            transform={`translate(${GUARD_RIGHT} 0) scale(${bladeProgress} 1) translate(${-GUARD_RIGHT} 0)`}
          >
            <path
              d={`M ${GUARD_RIGHT},${SWORD_CY - 18}
                  C ${GUARD_RIGHT + 250},${SWORD_CY - 30} ${RIGHT_TIP_X - 200},${SWORD_CY - 14} ${RIGHT_TIP_X},${SWORD_CY}
                  C ${RIGHT_TIP_X - 200},${SWORD_CY + 14} ${GUARD_RIGHT + 250},${SWORD_CY + 30} ${GUARD_RIGHT},${SWORD_CY + 18}
                  Z`}
              fill="url(#ledge-blade-r)"
              stroke={trump.light}
              strokeWidth={1.5}
            />
            <path
              d={`M ${GUARD_RIGHT + 20},${SWORD_CY - 12}
                  C ${GUARD_RIGHT + 250},${SWORD_CY - 22} ${RIGHT_TIP_X - 250},${SWORD_CY - 8} ${RIGHT_TIP_X - 30},${SWORD_CY - 2}`}
              stroke="#ffffff"
              strokeWidth={2}
              fill="none"
              opacity={0.4}
              clipPath="url(#ledge-blade-r-clip)"
            />
          </g>

          {/* 가드 + 그립 + 폼멜 */}
          <g
            opacity={handleOpacity}
            transform={`translate(${SWORD_CX} ${SWORD_CY}) scale(${handleScale}) translate(${-SWORD_CX} ${-SWORD_CY})`}
          >
            <rect
              x={GUARD_LEFT}
              y={SWORD_CY - GUARD_H / 2}
              width={GUARD_W}
              height={GUARD_H}
              rx={10}
              fill="url(#ledge-hilt)"
              stroke={colors.accent.warningLight}
              strokeWidth={2}
            />
            <rect
              x={SWORD_CX - 22}
              y={SWORD_CY + GUARD_H / 2}
              width={44}
              height={56}
              rx={6}
              fill="#3d2817"
              stroke={colors.accent.warning}
              strokeWidth={1.5}
            />
            {[0, 1, 2, 3].map((i) => (
              <line
                key={`gh-${i}`}
                x1={SWORD_CX - 22}
                y1={SWORD_CY + GUARD_H / 2 + 12 + i * 11}
                x2={SWORD_CX + 22}
                y2={SWORD_CY + GUARD_H / 2 + 12 + i * 11}
                stroke={colors.accent.warning}
                strokeWidth={1}
                opacity={0.4}
              />
            ))}
            {[0, 1].map((i) => (
              <line
                key={`gv-${i}`}
                x1={SWORD_CX - 11 + i * 22}
                y1={SWORD_CY + GUARD_H / 2 + 4}
                x2={SWORD_CX - 11 + i * 22}
                y2={SWORD_CY + GUARD_H / 2 + 52}
                stroke={colors.accent.warning}
                strokeWidth={1}
                opacity={0.3}
              />
            ))}
            <circle
              cx={SWORD_CX}
              cy={SWORD_CY + GUARD_H / 2 + 64}
              r={14}
              fill="url(#ledge-hilt)"
              stroke={colors.accent.warningLight}
              strokeWidth={2}
            />
          </g>
        </g>
      </svg>

      {/* 좌측 라벨 "지배" */}
      <BigLabel
        cx={LEFT_TIP_X}
        text={leftEdge}
        y={LABEL_BIG_Y}
        color={chip.base}
        glow={glowText("chip", labelOpacity * 0.6)}
        opacity={labelOpacity}
        ty={labelTy}
      />

      {/* 우측 라벨 "파산" */}
      <BigLabel
        cx={RIGHT_TIP_X}
        text={rightEdge}
        y={LABEL_BIG_Y}
        color={trump.base}
        glow={glowText("trump", labelOpacity * 0.6)}
        opacity={labelOpacity}
        ty={labelTy}
      />

      {/* 하단 한 줄 강조 문구: "이걸 할 수 있는 이유는 단 하나, 빅스택" */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: BOTTOM_Y,
          display: "flex",
          alignItems: "baseline",
          justifyContent: "center",
          gap: spacing.lg,
          whiteSpace: "nowrap",
        }}
      >
        <span
          style={{
            opacity: leadInOpacity,
            transform: `translateY(${leadInTy}px)`,
            fontSize: 64,
            fontWeight: typography.weight.semibold,
            color: colors.text.primary,
            letterSpacing: typography.letterSpacing.tight,
            lineHeight: 1,
          }}
        >
          {leadIn}
        </span>
        <span
          style={{
            display: "inline-flex",
            alignItems: "baseline",
            fontSize: typography.size.hero,
            fontWeight: typography.weight.extrabold,
            color: chip.base,
            letterSpacing: typography.letterSpacing.tight,
            lineHeight: 1,
            textShadow: answerShadow,
          }}
        >
          {answer.split("").map((ch, i) => {
            const a = charStagger(frame, ANSWER_START, i, 6, fps);
            return (
              <span
                key={i}
                style={{
                  display: "inline-block",
                  opacity: a.opacity,
                  transform: `scale(${a.scale * (1 + (answerPulse - 1) * 0.5)})`,
                }}
              >
                {ch}
              </span>
            );
          })}
        </span>
      </div>
    </div>
  );
};

const BigLabel: React.FC<{
  cx: number;
  text: string;
  y: number;
  color: string;
  glow: string;
  opacity: number;
  ty: number;
}> = ({ cx, text, y, color, glow, opacity, ty }) => (
  <div
    style={{
      position: "absolute",
      left: cx - 200,
      top: y,
      width: 400,
      textAlign: "center",
      opacity,
      transform: `translateY(${ty}px)`,
      fontSize: typography.size.h1,
      fontWeight: typography.weight.extrabold,
      color,
      letterSpacing: typography.letterSpacing.tight,
      lineHeight: 1,
      textShadow: glow,
    }}
  >
    {text}
  </div>
);
