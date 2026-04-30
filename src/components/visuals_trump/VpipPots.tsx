import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import {
  VISUAL_AREA,
  colors,
  getAccent,
  glowText,
  motion,
  radius,
  spacing,
  typography,
} from "../../design/tokens";
import { countUp, pulse } from "../../utils/dynamics";
import type { VisualProps } from "./types";

interface NormalRef {
  label?: string;
  value?: string;
}

interface VpipPotsData {
  vpipValue?: number;
  vpipLabel?: string;
  normalReference?: NormalRef;
  trumpPots?: string[];
}

// 강조 카드 인덱스
const HIGHLIGHT = new Set([0, 1, 4]);

// 카드 크기/간격
const CARD_W = 120;
const CARD_H = 170;
const GAP_X = 18;
const GAP_Y = 18;

// 5x3 그리드
const GRID_COLS = 5;
const GRID_ROWS = 3;
const GRID_W = GRID_COLS * CARD_W + (GRID_COLS - 1) * GAP_X; // 720
const GRID_H = GRID_ROWS * CARD_H + (GRID_ROWS - 1) * GAP_Y; // 546

// 회전 각도 (deterministic)
const ROTATIONS = [-7, 4, -3, 6, -5, 5, -7, 3, -4, 6, -3, 5, -6, 4, -5];
// 살짝 오프셋 (지터)
const OFFSETS = [
  { x: 0, y: -8 }, { x: -10, y: 12 }, { x: 8, y: -4 }, { x: 0, y: 10 }, { x: -6, y: -6 },
  { x: 12, y: 0 }, { x: -8, y: 8 }, { x: 6, y: -10 }, { x: 0, y: 6 }, { x: 10, y: -4 },
  { x: -4, y: 8 }, { x: 8, y: -6 }, { x: 0, y: 4 }, { x: -10, y: 0 }, { x: 6, y: 8 },
];

// z-패턴 등장 순서: 좌→우(0~4), 우→좌(5~9), 좌→우(10~14)
const APPEAR_ORDER = [0, 1, 2, 3, 4, 9, 8, 7, 6, 5, 10, 11, 12, 13, 14];

export const VpipPots: React.FC<VisualProps<VpipPotsData>> = ({
  visualData,
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const target = visualData?.vpipValue ?? 0;
  const vpipLabel = visualData?.vpipLabel ?? "";
  const ref = visualData?.normalReference;
  const pots = visualData?.trumpPots ?? [];

  const accent = getAccent(accentColor);

  // VPIP 카운트업 0→target
  const valueShown = countUp(frame, 0, 40, target);

  // 글로우 페이드인 + 펄스
  const glowI = interpolate(frame, [25, 45], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const glowPulse = pulse(frame, 45, 0.1);
  const numberGlow = glowText(accentColor, glowI * glowPulse);

  return (
    <div style={{ width: "100%", height: "100%", position: "relative" }}>
      {/* 좌측 — 카드 그리드 */}
      <div
        style={{
          position: "absolute",
          top: 40,
          left: 20,
          width: GRID_W,
          height: GRID_H,
        }}
      >
        {pots.slice(0, 15).map((pot, idx) => {
          const col = idx % GRID_COLS;
          const row = Math.floor(idx / GRID_COLS);
          const x = col * (CARD_W + GAP_X) + OFFSETS[idx].x;
          const y = row * (CARD_H + GAP_Y) + OFFSETS[idx].y;
          const order = APPEAR_ORDER.indexOf(idx);
          const startFrame = 15 + order * 4;
          return (
            <Card
              key={idx}
              x={x}
              y={y}
              rot={ROTATIONS[idx]}
              text={pot}
              highlighted={HIGHLIGHT.has(idx)}
              accent={accent}
              startFrame={startFrame}
              fps={fps}
              frame={frame}
            />
          );
        })}
      </div>

      {/* 우측 — VPIP 큰 숫자 */}
      <div
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          right: 40,
          width: 360,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-end",
          justifyContent: "center",
          gap: spacing.md,
        }}
      >
        {ref?.value && (
          <div
            style={{
              opacity: interpolate(frame, [40, 55], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end",
              gap: spacing.xs,
            }}
          >
            <div
              style={{
                fontSize: typography.size.small,
                color: colors.text.muted,
                letterSpacing: typography.letterSpacing.wide,
                textTransform: "uppercase",
              }}
            >
              {ref.label}
            </div>
            <div
              style={{
                fontSize: typography.size.caption,
                fontWeight: typography.weight.semibold,
                color: colors.text.secondary,
              }}
            >
              {ref.value}
            </div>
          </div>
        )}

        <div
          style={{
            fontSize: typography.size.hero,
            fontWeight: typography.weight.extrabold,
            color: accent.base,
            lineHeight: 1,
            letterSpacing: typography.letterSpacing.tight,
            textShadow: numberGlow,
          }}
        >
          {valueShown}
          <span style={{ fontSize: typography.size.h1 }}>%</span>
        </div>
        <div
          style={{
            fontSize: typography.size.h2,
            fontWeight: typography.weight.semibold,
            color: colors.text.secondary,
            letterSpacing: typography.letterSpacing.wide,
          }}
        >
          {vpipLabel}
        </div>
      </div>
    </div>
  );
};

const Card: React.FC<{
  x: number;
  y: number;
  rot: number;
  text: string;
  highlighted: boolean;
  accent: { base: string; light: string; dim: string };
  startFrame: number;
  fps: number;
  frame: number;
}> = ({ x, y, rot, text, highlighted, accent, startFrame, fps, frame }) => {
  // 위에서 떨어지면서 회전
  const enter = spring({
    frame: frame - startFrame,
    fps,
    config: { damping: 14, mass: 0.7, stiffness: 160 },
  });
  const opacity = interpolate(
    frame,
    [startFrame, startFrame + motion.duration.enter],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const yOffset = interpolate(enter, [0, 1], [-50, 0]);
  const initialRot = rot < 0 ? rot - 8 : rot + 8;
  const rotation = interpolate(enter, [0, 1], [initialRot, rot]);

  // 강조 카드 추가 효과: 글로우 페이드인 + scale up
  const highlightStart = startFrame + 5;
  const highlightT = interpolate(
    frame,
    [highlightStart, highlightStart + 12],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const scaleBump = highlighted
    ? 1 + Math.sin(highlightT * Math.PI) * 0.05
    : 1;

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y + yOffset,
        width: CARD_W,
        height: CARD_H,
        opacity,
        transform: `rotate(${rotation}deg) scale(${scaleBump})`,
        backgroundColor: highlighted ? accent.dim : colors.bg.surface,
        border: `1px solid ${highlighted ? accent.light : colors.border.subtle}`,
        borderRadius: radius.md,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: spacing.sm,
        textAlign: "center",
        fontSize: typography.size.caption,
        fontWeight: typography.weight.semibold,
        color: highlighted ? colors.text.primary : colors.text.secondary,
        letterSpacing: typography.letterSpacing.normal,
        wordBreak: "keep-all",
      }}
    >
      {text}
    </div>
  );
};
