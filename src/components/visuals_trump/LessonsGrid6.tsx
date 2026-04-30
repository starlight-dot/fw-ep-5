import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import {
  colors,
  getAccent,
  glowDropShadow,
  motion,
  radius,
  spacing,
  typography,
} from "../../design/tokens";
import { pulse, riseAndScale } from "../../utils/dynamics";
import type { VisualProps } from "./types";

interface Lesson {
  num: number;
  type: "good" | "bad";
  title: string;
  body: string;
}

interface LessonsData {
  lessons?: Lesson[];
}

export const LessonsGrid6: React.FC<VisualProps<LessonsData>> = ({
  visualData,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lessons = visualData?.lessons ?? [];

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "grid",
        gridTemplateColumns: "repeat(3, 1fr)",
        gridTemplateRows: "1fr 1fr",
        gap: spacing.md,
        padding: spacing.sm,
      }}
    >
      {lessons.map((lesson, i) => {
        // 상단(0~2) 좌→우, 하단(3~5) 좌→우
        const order = i;
        const startFrame = order * 8;
        return (
          <LessonCard
            key={i}
            lesson={lesson}
            startFrame={startFrame}
            fps={fps}
            frame={frame}
          />
        );
      })}
    </div>
  );
};

const LessonCard: React.FC<{
  lesson: Lesson;
  startFrame: number;
  fps: number;
  frame: number;
}> = ({ lesson, startFrame, fps, frame }) => {
  const isGood = lesson.type === "good";
  const accent = getAccent(isGood ? "chip" : "warning");

  const card = riseAndScale(frame, startFrame, fps);

  // 등장 후 미세한 펄스 글로우
  const pulseStart = startFrame + 25;
  const glowI =
    interpolate(
      frame,
      [pulseStart, pulseStart + 10],
      [0, 0.4],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
    ) * pulse(frame, pulseStart, 0.3);

  return (
    <div
      style={{
        opacity: card.opacity,
        transform: `translateY(${card.y}px) scale(${card.scale})`,
        backgroundColor: colors.bg.surface,
        border: `2px solid ${accent.dim}`,
        borderRadius: radius.lg,
        padding: spacing.lg,
        display: "flex",
        flexDirection: "column",
        gap: spacing.sm,
        filter: glowDropShadow(isGood ? "chip" : "warning", glowI),
      }}
    >
      <div
        style={{
          fontSize: typography.size.small,
          fontWeight: typography.weight.extrabold,
          color: accent.base,
          letterSpacing: typography.letterSpacing.wide,
        }}
      >
        {isGood ? "GOOD ✓" : "AVOID ✗"}
      </div>
      <div
        style={{
          fontSize: typography.size.h1,
          fontWeight: typography.weight.extrabold,
          color: accent.base,
          lineHeight: 1,
          letterSpacing: typography.letterSpacing.tight,
        }}
      >
        {String(((lesson.num - 1) % 3) + 1).padStart(2, "0")}
      </div>
      <div
        style={{
          fontSize: typography.size.h2,
          fontWeight: typography.weight.semibold,
          color: colors.text.primary,
          lineHeight: typography.lineHeight.tight,
        }}
      >
        {lesson.title}
      </div>
      <div
        style={{
          fontSize: typography.size.caption,
          color: colors.text.secondary,
          lineHeight: typography.lineHeight.normal,
        }}
      >
        {lesson.body}
      </div>
    </div>
  );
};
