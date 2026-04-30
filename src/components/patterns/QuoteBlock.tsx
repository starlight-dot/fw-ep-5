import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import {
  colors,
  motion,
  spacing,
  typography,
  getAccent,
  type AccentKey,
} from "../../design/tokens";

interface QuoteBlockProps {
  quote: string;
  attribution?: string;
  accent?: AccentKey;
  delay?: number;
}

// 인용/핵심 메시지 강조
export const QuoteBlock: React.FC<QuoteBlockProps> = ({
  quote,
  attribution,
  accent = "info",
  delay = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame - delay;

  const enter = spring({
    frame: t,
    fps,
    config: motion.spring.soft,
  });
  const opacity = interpolate(t, [0, motion.duration.slow], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const translateY = interpolate(enter, [0, 1], [16, 0]);

  const attribOpacity = interpolate(
    t,
    [motion.duration.normal, motion.duration.normal + motion.duration.enter],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  const accentColors = getAccent(accent);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: spacing.lg,
        paddingLeft: spacing.xxxl,
        paddingRight: spacing.xxxl,
        width: "100%",
        textAlign: "center",
      }}
    >
      <div
        style={{
          opacity,
          fontSize: typography.size.hero,
          fontWeight: typography.weight.extrabold,
          color: accentColors.base,
          lineHeight: 1,
          letterSpacing: typography.letterSpacing.tight,
        }}
      >
        “
      </div>

      <div
        style={{
          opacity,
          transform: `translateY(${translateY}px)`,
          fontSize: typography.size.h1,
          fontWeight: typography.weight.extrabold,
          color: colors.text.primary,
          lineHeight: typography.lineHeight.tight,
          letterSpacing: typography.letterSpacing.tight,
          maxWidth: 1400,
        }}
      >
        {quote}
      </div>

      {attribution && (
        <div
          style={{
            opacity: attribOpacity,
            fontSize: typography.size.caption,
            fontWeight: typography.weight.semibold,
            color: colors.text.secondary,
            letterSpacing: typography.letterSpacing.wide,
            textTransform: "uppercase",
            marginTop: spacing.md,
          }}
        >
          — {attribution}
        </div>
      )}
    </div>
  );
};
