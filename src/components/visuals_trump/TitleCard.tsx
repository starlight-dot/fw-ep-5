import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import {
  colors,
  glowText,
  motion,
  spacing,
  typography,
} from "../../design/tokens";
import type { VisualProps } from "./types";

interface TitleCardData {
  title?: string;
  subtitleLines?: string[];
  tagline?: string;
}

// 씬 1 전용: 화면 수직 중앙에 tagline → title → subtitle 순으로 등장
// 메인 타이틀에 trump 글로우 (프레임 25~45 페이드인)
export const TitleCard: React.FC<VisualProps<TitleCardData>> = ({
  visualData,
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const title = visualData?.title ?? "";
  const subtitleLines = visualData?.subtitleLines ?? [];
  const tagline = visualData?.tagline ?? "";

  // tagline: fadeIn (0~10)
  const taglineOpacity = interpolate(frame, [0, 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // title: spring + translateY(30→0) + fadeIn (5~25)
  const titleSpring = spring({
    frame: frame - 5,
    fps,
    config: motion.spring.soft,
  });
  const titleOpacity = interpolate(frame, [5, 25], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const titleTranslateY = interpolate(titleSpring, [0, 1], [30, 0]);

  // 글로우 페이드인 (25~45)
  const glowIntensity = interpolate(frame, [25, 45], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const titleTextShadow = glowText(accentColor, glowIntensity);

  // subtitle: spring + fadeIn (15~35)
  const subSpring = spring({
    frame: frame - 15,
    fps,
    config: motion.spring.soft,
  });
  const subOpacity = interpolate(frame, [15, 35], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const subTranslateY = interpolate(subSpring, [0, 1], [20, 0]);

  return (
    <div
      style={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: spacing.lg,
      }}
    >
      <h1
        style={{
          margin: 0,
          opacity: titleOpacity,
          transform: `translateY(${titleTranslateY}px)`,
          fontSize: typography.size.hero,
          fontWeight: typography.weight.extrabold,
          letterSpacing: typography.letterSpacing.tight,
          lineHeight: typography.lineHeight.tight,
          color: colors.text.primary,
          textAlign: "center",
          textShadow: titleTextShadow,
        }}
      >
        {title}
      </h1>

      {subtitleLines.length > 0 && (
        <div
          style={{
            opacity: subOpacity,
            transform: `translateY(${subTranslateY}px)`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: spacing.xs,
          }}
        >
          {subtitleLines.map((line, i) => (
            <div
              key={i}
              style={{
                fontSize: typography.size.hero,
                fontWeight: typography.weight.extrabold,
                letterSpacing: typography.letterSpacing.tight,
                lineHeight: typography.lineHeight.tight,
                color: colors.text.primary,
                textAlign: "center",
                textShadow: titleTextShadow,
              }}
            >
              {line}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
