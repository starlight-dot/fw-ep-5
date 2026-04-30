import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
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
import { countUp, gaugeFill, pulse, stackDrop } from "../../utils/dynamics";
import type { VisualProps } from "./types";

interface LooseStat {
  value: number;
  unit: string;
  name: string;
}

interface LagData {
  loose?: {
    label: string;
    korLabel: string;
    stat: LooseStat;
    comparison: string;
    pots: string[];
  };
  aggressive?: {
    label: string;
    korLabel: string;
    ladder: { value: string; bet: string }[];
    principle: string;
  };
}

const GAUGE_R = 90;
const GAUGE_STROKE = 12;
const GAUGE_CIRC = 2 * Math.PI * GAUGE_R;
const GAUGE_BOX = (GAUGE_R + GAUGE_STROKE) * 2;

const CHIP_RX = 38;
const CHIP_RY = 7;
const CHIP_PER = CHIP_RY * 2 + 2;

export const LagLooseAggressive: React.FC<VisualProps<LagData>> = ({
  visualData,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const loose = visualData?.loose;
  const aggressive = visualData?.aggressive;

  const trump = getAccent("trump");

  // VPIP 게이지 + 카운트업
  const targetValue = loose?.stat.value ?? 0;
  const dashOffset = gaugeFill(frame, 5, 25, targetValue, GAUGE_CIRC);
  const valueShown = countUp(frame, 5, 30, targetValue);
  const glowI = interpolate(frame, [25, 45], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const numberGlow = glowText("trump", glowI * pulse(frame, 45, 0.1));

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
      }}
    >
      {/* 좌측 LOOSE */}
      <div
        style={{
          flex: 1,
          padding: spacing.md,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: spacing.sm,
          borderRight: `1px solid ${colors.border.subtle}`,
        }}
      >
        <SectionHeader
          big={loose?.label ?? ""}
          small={loose?.korLabel ?? ""}
          accent="trump"
          delay={0}
        />

        <div style={{ position: "relative", width: GAUGE_BOX, height: GAUGE_BOX }}>
          <svg width={GAUGE_BOX} height={GAUGE_BOX}>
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
              stroke={trump.base}
              strokeWidth={GAUGE_STROKE}
              strokeLinecap="round"
              strokeDasharray={GAUGE_CIRC}
              strokeDashoffset={dashOffset}
              transform={`rotate(-90 ${GAUGE_BOX / 2} ${GAUGE_BOX / 2})`}
            />
          </svg>
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 2,
            }}
          >
            <div
              style={{
                fontSize: typography.size.h1,
                fontWeight: typography.weight.extrabold,
                color: colors.text.primary,
                lineHeight: 1,
                textShadow: numberGlow,
              }}
            >
              {valueShown}
              {loose?.stat.unit}
            </div>
            <div
              style={{
                fontSize: typography.size.caption,
                fontWeight: typography.weight.semibold,
                color: colors.text.secondary,
                letterSpacing: typography.letterSpacing.wide,
              }}
            >
              {loose?.stat.name}
            </div>
          </div>
        </div>

        <div
          style={{
            opacity: interpolate(frame, [40, 55], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
            fontSize: typography.size.small,
            color: colors.text.muted,
          }}
        >
          {loose?.comparison}
        </div>

        {/* 팟 태그 흩뿌림 */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: spacing.xs,
            justifyContent: "center",
            paddingTop: spacing.sm,
            maxWidth: 720,
          }}
        >
          {(loose?.pots ?? []).map((pot, i) => (
            <PotTag
              key={i}
              text={pot}
              startFrame={20 + i * 2}
              frame={frame}
            />
          ))}
        </div>
      </div>

      {/* 우측 AGGRESSIVE */}
      <div
        style={{
          flex: 1,
          padding: spacing.md,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: spacing.md,
        }}
      >
        <SectionHeader
          big={aggressive?.label ?? ""}
          small={aggressive?.korLabel ?? ""}
          accent="trump"
          delay={4}
        />

        {/* 3단 칩탑 ladder */}
        <div
          style={{
            flex: 1,
            width: "100%",
            position: "relative",
          }}
        >
          <svg width="100%" height="100%" viewBox="0 0 700 380" preserveAspectRatio="xMidYMid meet">
            {(aggressive?.ladder ?? []).map((step, i) => {
              const chips = [6, 14, 24][i] ?? 6;
              const cx = 110 + i * 240;
              const baselineY = 360 - i * 60;
              const isFinal = i === 2;
              const startFrame = 35 + i * 18;
              return (
                <ChipPile
                  key={i}
                  cx={cx}
                  baselineY={baselineY}
                  chips={chips}
                  step={step}
                  isFinal={isFinal}
                  startFrame={startFrame}
                  fps={fps}
                  frame={frame}
                />
              );
            })}
          </svg>
        </div>

        <div
          style={{
            opacity: interpolate(frame, [110, 130], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
            fontSize: typography.size.body,
            fontWeight: typography.weight.semibold,
            color: trump.base,
            textAlign: "center",
          }}
        >
          {aggressive?.principle}
        </div>
      </div>
    </div>
  );
};

const SectionHeader: React.FC<{
  big: string;
  small: string;
  accent: "trump" | "chip" | "warning" | "info";
  delay: number;
}> = ({ big, small, accent, delay }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(
    frame,
    [delay, delay + motion.duration.enter],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const accentC = getAccent(accent);
  return (
    <div style={{ opacity, textAlign: "center" }}>
      <div
        style={{
          fontSize: typography.size.h1,
          fontWeight: typography.weight.extrabold,
          color: accentC.base,
          letterSpacing: "0.05em",
        }}
      >
        {big}
      </div>
      <div
        style={{
          fontSize: typography.size.caption,
          fontWeight: typography.weight.semibold,
          color: colors.text.secondary,
          letterSpacing: typography.letterSpacing.wide,
        }}
      >
        {small}
      </div>
    </div>
  );
};

const PotTag: React.FC<{
  text: string;
  startFrame: number;
  frame: number;
}> = ({ text, startFrame, frame }) => {
  const opacity = interpolate(
    frame,
    [startFrame, startFrame + motion.duration.enter],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  return (
    <div
      style={{
        opacity,
        padding: `${spacing.xs}px ${spacing.md}px`,
        backgroundColor: colors.bg.surface,
        border: `1px solid ${colors.border.subtle}`,
        borderRadius: radius.pill,
        fontSize: typography.size.small,
        fontWeight: typography.weight.semibold,
        color: colors.text.primary,
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
};

const ChipPile: React.FC<{
  cx: number;
  baselineY: number;
  chips: number;
  step: { value: string; bet: string };
  isFinal: boolean;
  startFrame: number;
  fps: number;
  frame: number;
}> = ({ cx, baselineY, chips, step, isFinal, startFrame, fps, frame }) => {
  const trump = getAccent("trump");
  const glowI = isFinal
    ? interpolate(
        frame,
        [startFrame + chips * 3, startFrame + chips * 3 + 16],
        [0, 1],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
      ) * pulse(frame, startFrame + chips * 3 + 16, 0.2)
    : 0;

  const labelOpacity = interpolate(
    frame,
    [startFrame + chips * 3, startFrame + chips * 3 + motion.duration.enter],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  const topY = baselineY - chips * CHIP_PER;

  return (
    <g
      style={isFinal ? { filter: glowDropShadow("trump", glowI) } : undefined}
    >
      {Array.from({ length: chips }).map((_, i) => {
        const cy = baselineY - i * CHIP_PER - CHIP_RY;
        const drop = stackDrop(frame, startFrame, i, fps);
        return (
          <g key={i} transform={`translate(0 ${drop.y})`}>
            <ellipse
              cx={cx}
              cy={cy}
              rx={CHIP_RX}
              ry={CHIP_RY}
              fill={trump.base}
              stroke={trump.light}
              strokeWidth={1.5}
              opacity={drop.opacity}
            />
          </g>
        );
      })}
      <text
        x={cx}
        y={topY - 16}
        textAnchor="middle"
        fill={trump.base}
        fontSize={36}
        fontWeight={800}
        opacity={labelOpacity}
      >
        {step.value}
      </text>
      <text
        x={cx}
        y={topY - 50}
        textAnchor="middle"
        fill={colors.text.muted}
        fontSize={16}
        fontWeight={600}
        letterSpacing="0.15em"
        opacity={labelOpacity}
        style={{ textTransform: "uppercase" }}
      >
        {step.bet}
      </text>
    </g>
  );
};
