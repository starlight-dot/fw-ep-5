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

interface StackItem {
  label: string;
  height: number; // 0 ~ 1 비율
  accent?: AccentKey;
}

interface ChipStackProps {
  stacks: StackItem[];
  delay?: number;
  maxStackPx?: number; // 최대 스택 높이 (픽셀)
}

const CHIP_HEIGHT = 22;
const CHIP_WIDTH = 140;
const CHIP_GAP = 4;
const STACK_GAP = 80;
const STAGGER = 4;

// 포커 칩 스택 시각화 (씬 2, 6, 19에서 사용)
export const ChipStack: React.FC<ChipStackProps> = ({
  stacks,
  delay = 0,
  maxStackPx = 520,
}) => {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
        gap: STACK_GAP,
        width: "100%",
      }}
    >
      {stacks.map((stack, idx) => (
        <SingleStack
          key={idx}
          stack={stack}
          delay={delay + idx * STAGGER}
          maxStackPx={maxStackPx}
        />
      ))}
    </div>
  );
};

const SingleStack: React.FC<{
  stack: StackItem;
  delay: number;
  maxStackPx: number;
}> = ({ stack, delay, maxStackPx }) => {
  const accentKey = stack.accent ?? "chip";
  const accent = getAccent(accentKey);

  const ratio = Math.max(0, Math.min(1, stack.height));
  const targetHeight = Math.max(CHIP_HEIGHT, ratio * maxStackPx);
  const totalChips = Math.max(
    1,
    Math.round(targetHeight / (CHIP_HEIGHT + CHIP_GAP)),
  );
  const stackHeight = totalChips * (CHIP_HEIGHT + CHIP_GAP);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: spacing.md,
      }}
    >
      <div
        style={{
          position: "relative",
          width: CHIP_WIDTH,
          height: stackHeight,
        }}
      >
        {Array.from({ length: totalChips }).map((_, i) => (
          <Chip
            key={i}
            index={i}
            total={totalChips}
            accent={accent}
            delay={delay + i * 1.5}
          />
        ))}
      </div>
      <div
        style={{
          fontSize: typography.size.caption,
          fontWeight: typography.weight.semibold,
          color: colors.text.secondary,
          letterSpacing: typography.letterSpacing.wide,
          textTransform: "uppercase",
        }}
      >
        {stack.label}
      </div>
    </div>
  );
};

const Chip: React.FC<{
  index: number;
  total: number;
  accent: { base: string; light: string; dim: string };
  delay: number;
}> = ({ index, total, accent, delay }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame - delay;

  const enter = spring({
    frame: t,
    fps,
    config: motion.spring.bouncy,
  });
  const opacity = interpolate(t, [0, motion.duration.fast], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const translateY = interpolate(enter, [0, 1], [40, 0]);

  // 위에서 아래로 쌓이도록 인덱스 0이 맨 아래
  const bottomOffset = index * (CHIP_HEIGHT + CHIP_GAP);

  return (
    <div
      style={{
        position: "absolute",
        bottom: bottomOffset,
        left: 0,
        right: 0,
        height: CHIP_HEIGHT,
        opacity,
        transform: `translateY(${translateY}px)`,
        background: `linear-gradient(180deg, ${accent.light} 0%, ${accent.base} 100%)`,
        borderRadius: CHIP_HEIGHT / 2,
        border: `2px solid ${accent.light}`,
        boxShadow: `0 2px 0 rgba(0,0,0,0.25), inset 0 1px 0 rgba(255,255,255,0.2)`,
      }}
    />
  );
};
