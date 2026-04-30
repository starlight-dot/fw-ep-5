import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import {
  colors,
  motion,
  radius,
  spacing,
  typography,
} from "../../design/tokens";

interface PlaceholderProps {
  visualKey: string;
}

// 미구현 비주얼 placeholder. visual 키 + "구현 예정" 라벨 표시
export const Placeholder: React.FC<PlaceholderProps> = ({ visualKey }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(
    frame,
    [0, motion.duration.enter],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <div
      style={{
        opacity,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: spacing.md,
      }}
    >
      <div
        style={{
          padding: `${spacing.md}px ${spacing.xl}px`,
          backgroundColor: colors.bg.surface,
          border: `1px dashed ${colors.border.strong}`,
          borderRadius: radius.lg,
          fontSize: typography.size.h2,
          fontWeight: typography.weight.extrabold,
          color: colors.text.primary,
          letterSpacing: typography.letterSpacing.normal,
          fontFamily:
            "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
        }}
      >
        {visualKey}
      </div>
      <div
        style={{
          fontSize: typography.size.caption,
          fontWeight: typography.weight.semibold,
          color: colors.text.muted,
          letterSpacing: typography.letterSpacing.wide,
          textTransform: "uppercase",
        }}
      >
        구현 예정
      </div>
    </div>
  );
};
