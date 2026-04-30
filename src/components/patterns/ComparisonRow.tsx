import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import {
  colors,
  motion,
  spacing,
  typography,
  type AccentKey,
} from "../../design/tokens";
import { StatCard } from "./StatCard";

interface ComparisonSide {
  label: string;
  value: string;
  accent?: AccentKey;
}

interface ComparisonRowProps {
  left: ComparisonSide;
  right: ComparisonSide;
  vsLabel?: string;
  delay?: number;
}

const STAGGER = 6;

// 좌우 50:50 비교 (트럼프 vs 일반 대통령 등)
export const ComparisonRow: React.FC<ComparisonRowProps> = ({
  left,
  right,
  vsLabel = "vs",
  delay = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame - delay;

  const vsEnter = spring({
    frame: t - STAGGER,
    fps,
    config: motion.spring.snappy,
  });
  const vsScale = interpolate(vsEnter, [0, 1], [0.6, 1]);
  const vsOpacity = interpolate(
    t,
    [STAGGER, STAGGER + motion.duration.enter],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: spacing.xl,
        width: "100%",
      }}
    >
      <div style={{ flex: 1, display: "flex", justifyContent: "flex-end" }}>
        <StatCard
          value={left.value}
          label={left.label}
          accent={left.accent}
          size="md"
          delay={delay}
        />
      </div>

      <div
        style={{
          opacity: vsOpacity,
          transform: `scale(${vsScale})`,
          fontSize: typography.size.h2,
          fontWeight: typography.weight.extrabold,
          color: colors.text.muted,
          letterSpacing: typography.letterSpacing.wide,
          textTransform: "uppercase",
          minWidth: 80,
          textAlign: "center",
        }}
      >
        {vsLabel}
      </div>

      <div style={{ flex: 1, display: "flex", justifyContent: "flex-start" }}>
        <StatCard
          value={right.value}
          label={right.label}
          accent={right.accent}
          size="md"
          delay={delay + STAGGER * 2}
        />
      </div>
    </div>
  );
};
