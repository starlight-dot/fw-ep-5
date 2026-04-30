import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import {
  colors,
  motion,
  radius,
  spacing,
  typography,
  getAccent,
  type AccentKey,
} from "../../design/tokens";

type StatCardSize = "sm" | "md" | "lg";

interface StatCardProps {
  value: string;
  label: string;
  accent?: AccentKey;
  size?: StatCardSize;
  delay?: number;
}

const sizeMap: Record<StatCardSize, { value: number; label: number; pad: number }> = {
  sm: { value: typography.size.h2, label: typography.size.small, pad: spacing.md },
  md: { value: typography.size.h1, label: typography.size.caption, pad: spacing.lg },
  lg: { value: typography.size.hero, label: typography.size.body, pad: spacing.xl },
};

export const StatCard: React.FC<StatCardProps> = ({
  value,
  label,
  accent = "info",
  size = "md",
  delay = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame - delay;

  const enter = spring({
    frame: t,
    fps,
    config: motion.spring.snappy,
  });
  const scale = interpolate(enter, [0, 1], [0.9, 1]);
  const opacity = interpolate(t, [0, motion.duration.enter], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const dims = sizeMap[size];
  const accentColors = getAccent(accent);

  return (
    <div
      style={{
        opacity,
        transform: `scale(${scale})`,
        backgroundColor: colors.bg.surface,
        border: `1px solid ${colors.border.subtle}`,
        borderRadius: radius.lg,
        padding: dims.pad,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: spacing.sm,
        minWidth: 320,
      }}
    >
      <div
        style={{
          fontSize: dims.value,
          fontWeight: typography.weight.extrabold,
          letterSpacing: typography.letterSpacing.tight,
          lineHeight: typography.lineHeight.tight,
          color: accentColors.base,
        }}
      >
        {value}
      </div>
      <div
        style={{
          fontSize: dims.label,
          fontWeight: typography.weight.semibold,
          color: colors.text.secondary,
          letterSpacing: typography.letterSpacing.wide,
          textTransform: "uppercase",
        }}
      >
        {label}
      </div>
    </div>
  );
};
