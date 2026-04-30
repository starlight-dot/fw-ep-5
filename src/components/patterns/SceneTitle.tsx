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

type Indicator = "dot" | "bar" | "none";
type Align = "left" | "center";

interface SceneTitleProps {
  title: string;
  subtitle?: string;
  accent?: AccentKey;
  align?: Align;
  indicator?: Indicator;
  delay?: number;
}

// 씬 상단 타이틀 (모든 씬 공통). 기본 align center, indicator none
export const SceneTitle: React.FC<SceneTitleProps> = ({
  title,
  subtitle,
  accent = "info",
  align = "center",
  indicator = "none",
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

  const titleOpacity = interpolate(t, [0, motion.duration.enter], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const translateY = interpolate(enter, [0, 1], [20, 0]);

  const subtitleOpacity = interpolate(
    t,
    [motion.duration.fast, motion.duration.enter + motion.duration.fast],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  const accentColors = getAccent(accent);

  // 새 safeArea: 타이틀은 슬롯이 명시적으로 잡히므로 paddingTop 불필요
  const topOffset = 0;

  const isCenter = align === "center";

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: spacing.sm,
        paddingTop: topOffset,
        alignItems: isCenter ? "center" : "flex-start",
        textAlign: isCenter ? "center" : "left",
        width: "100%",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: isCenter ? "center" : "flex-start",
          gap: spacing.md,
          opacity: titleOpacity,
          transform: `translateY(${translateY}px)`,
        }}
      >
        {indicator === "dot" && (
          <div
            style={{
              width: 18,
              height: 18,
              borderRadius: "50%",
              backgroundColor: accentColors.base,
              boxShadow: `0 0 28px ${accentColors.base}`,
              flexShrink: 0,
            }}
          />
        )}
        {indicator === "bar" && (
          <div
            style={{
              width: 4,
              height: 56,
              borderRadius: 2,
              backgroundColor: accentColors.base,
              boxShadow: `0 0 24px ${accentColors.base}`,
              flexShrink: 0,
            }}
          />
        )}
        <h1
          style={{
            margin: 0,
            fontSize: typography.size.title,
            fontWeight: typography.weight.extrabold,
            letterSpacing: typography.letterSpacing.tight,
            lineHeight: typography.lineHeight.tight,
            color: colors.text.primary,
          }}
        >
          {title}
        </h1>
      </div>

      {subtitle && (
        <div
          style={{
            opacity: subtitleOpacity,
            fontSize: typography.size.subtitle,
            fontWeight: typography.weight.regular,
            color: colors.text.secondary,
            letterSpacing: typography.letterSpacing.normal,
            paddingLeft: isCenter || indicator === "none" ? 0 : spacing.lg,
          }}
        >
          {subtitle}
        </div>
      )}
    </div>
  );
};
