import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import {
  colors,
  getAccent,
  motion,
  radius,
  spacing,
  typography,
} from "../../design/tokens";
import { gaugeFill, pulse, riseAndScale } from "../../utils/dynamics";
import type { VisualProps } from "./types";

interface Weakness {
  num: number;
  title: string;
  metaphor: string;
  headsup?: { players: number; result: string };
  multiway?: { players: number; result: string };
  case?: string;
  triggers?: string[];
  lesson: string;
}

interface WeaknessesData {
  weaknesses?: Weakness[];
}

export const LagWeaknesses3: React.FC<VisualProps<WeaknessesData>> = ({
  visualData,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const weaknesses = visualData?.weaknesses ?? [];

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        gap: spacing.md,
        padding: spacing.sm,
      }}
    >
      {weaknesses.map((w, i) => (
        <WeaknessCard
          key={i}
          weakness={w}
          startFrame={i * 20}
          fps={fps}
          frame={frame}
        />
      ))}
    </div>
  );
};

const WeaknessCard: React.FC<{
  weakness: Weakness;
  startFrame: number;
  fps: number;
  frame: number;
}> = ({ weakness, startFrame, fps, frame }) => {
  const warning = getAccent("warning");
  const card = riseAndScale(frame, startFrame, fps);

  return (
    <div
      style={{
        flex: 1,
        opacity: card.opacity,
        transform: `translateY(${card.y}px) scale(${card.scale})`,
        backgroundColor: colors.bg.surface,
        border: `2px solid ${warning.base}`,
        borderRadius: radius.lg,
        padding: spacing.lg,
        display: "flex",
        flexDirection: "column",
        gap: spacing.md,
      }}
    >
      <div
        style={{
          fontSize: typography.size.hero,
          fontWeight: typography.weight.extrabold,
          color: warning.base,
          letterSpacing: typography.letterSpacing.tight,
          lineHeight: 1,
        }}
      >
        {String(weakness.num).padStart(2, "0")}
      </div>
      <div
        style={{
          fontSize: typography.size.h2,
          fontWeight: typography.weight.extrabold,
          color: colors.text.primary,
        }}
      >
        {weakness.title}
      </div>

      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Metaphor
          weakness={weakness}
          startFrame={startFrame + 10}
          frame={frame}
        />
      </div>

      <div
        style={{
          fontSize: typography.size.caption,
          color: colors.text.secondary,
          paddingTop: spacing.sm,
          borderTop: `1px solid ${colors.border.subtle}`,
          lineHeight: typography.lineHeight.normal,
        }}
      >
        {weakness.lesson}
      </div>
    </div>
  );
};

const Metaphor: React.FC<{
  weakness: Weakness;
  startFrame: number;
  frame: number;
}> = ({ weakness, startFrame, frame }) => {
  if (weakness.metaphor === "headsup-vs-multiway") {
    return <HeadsupVsMultiway weakness={weakness} startFrame={startFrame} frame={frame} />;
  }
  if (weakness.metaphor === "virus-vs-chips") {
    return <VirusVsChips startFrame={startFrame} frame={frame} />;
  }
  if (weakness.metaphor === "tilt-meter") {
    return <TiltMeter triggers={weakness.triggers ?? []} startFrame={startFrame} frame={frame} />;
  }
  return null;
};

const HeadsupVsMultiway: React.FC<{
  weakness: Weakness;
  startFrame: number;
  frame: number;
}> = ({ weakness, startFrame, frame }) => {
  const opacity = interpolate(
    frame,
    [startFrame, startFrame + 18],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const trump = getAccent("trump");
  const warning = getAccent("warning");
  const headsup = weakness.headsup;
  const multiway = weakness.multiway;

  return (
    <svg
      width="100%"
      height={180}
      viewBox="0 0 460 180"
      opacity={opacity}
    >
      {/* 헤즈업 */}
      <ellipse cx={110} cy={90} rx={70} ry={40} fill={colors.bg.elevated} stroke={colors.border.default} strokeWidth={2} />
      {Array.from({ length: headsup?.players ?? 2 }).map((_, i) => {
        const angle = (i / 2) * Math.PI * 2;
        const x = 110 + Math.cos(angle) * 65;
        const y = 90 + Math.sin(angle) * 35;
        return <circle key={i} cx={x} cy={y} r={8} fill={trump.base} />;
      })}
      <text
        x={110}
        y={155}
        textAnchor="middle"
        fontSize={14}
        fontWeight={700}
        fill={colors.text.muted}
        letterSpacing="0.1em"
      >
        HEADS-UP
      </text>

      {/* arrow */}
      <text x={230} y={95} textAnchor="middle" fontSize={28} fill={warning.base} fontWeight={700}>→</text>

      {/* 멀티웨이 */}
      <ellipse cx={350} cy={90} rx={70} ry={40} fill={colors.bg.elevated} stroke={colors.border.default} strokeWidth={2} />
      {Array.from({ length: multiway?.players ?? 6 }).map((_, i) => {
        const angle = (i / 6) * Math.PI * 2;
        const x = 350 + Math.cos(angle) * 65;
        const y = 90 + Math.sin(angle) * 35;
        return <circle key={i} cx={x} cy={y} r={8} fill={warning.base} />;
      })}
      <text
        x={350}
        y={155}
        textAnchor="middle"
        fontSize={14}
        fontWeight={700}
        fill={colors.text.muted}
        letterSpacing="0.1em"
      >
        MULTI-WAY
      </text>
    </svg>
  );
};

const VirusVsChips: React.FC<{
  startFrame: number;
  frame: number;
}> = ({ startFrame, frame }) => {
  const opacity = interpolate(
    frame,
    [startFrame, startFrame + 18],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const trump = getAccent("trump");
  return (
    <div
      style={{
        opacity,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: spacing.md,
      }}
    >
      {/* 칩 더미 */}
      <svg width={100} height={120} viewBox="0 0 100 120">
        {[0, 1, 2, 3].map((i) => (
          <ellipse
            key={i}
            cx={50}
            cy={100 - i * 20}
            rx={36}
            ry={9}
            fill={trump.base}
            stroke={trump.light}
            strokeWidth={1.5}
          />
        ))}
      </svg>
      {/* X */}
      <div
        style={{
          fontSize: 56,
          color: trump.base,
          fontWeight: 800,
          lineHeight: 1,
        }}
      >
        ✕
      </div>
      {/* 바이러스 */}
      <div style={{ fontSize: 96, lineHeight: 1 }}>🦠</div>
    </div>
  );
};

const TiltMeter: React.FC<{
  triggers: string[];
  startFrame: number;
  frame: number;
}> = ({ triggers, startFrame, frame }) => {
  const trump = getAccent("trump");
  const warning = getAccent("warning");

  const fillProgress = interpolate(
    frame,
    [startFrame, startFrame + 25],
    [0, 0.95],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const explodeOpacity = interpolate(
    frame,
    [startFrame + 25, startFrame + 35],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const explodeScale = pulse(frame, startFrame + 25, 0.2);

  return (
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
          fontSize: typography.size.small,
          fontWeight: typography.weight.extrabold,
          color: trump.base,
          letterSpacing: typography.letterSpacing.wide,
        }}
      >
        TILT
      </div>
      <div
        style={{
          width: 280,
          height: 24,
          backgroundColor: colors.bg.elevated,
          borderRadius: 12,
          overflow: "hidden",
          position: "relative",
        }}
      >
        <div
          style={{
            width: `${fillProgress * 100}%`,
            height: "100%",
            background: `linear-gradient(90deg, ${warning.base}, ${trump.base})`,
            transition: "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            right: -12,
            top: -6,
            opacity: explodeOpacity,
            transform: `scale(${explodeScale})`,
            fontSize: 36,
            lineHeight: 1,
          }}
        >
          💥
        </div>
      </div>
      <div style={{ display: "flex", gap: spacing.xs, marginTop: spacing.xs }}>
        {triggers.map((t, i) => (
          <span
            key={i}
            style={{
              padding: `2px ${spacing.xs}px`,
              fontSize: typography.size.small,
              backgroundColor: colors.bg.elevated,
              border: `1px solid ${colors.border.subtle}`,
              borderRadius: radius.pill,
              color: colors.text.secondary,
            }}
          >
            {t}
          </span>
        ))}
      </div>
    </div>
  );
};
