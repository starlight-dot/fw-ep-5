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

interface BulletItem {
  icon?: string;
  text: string;
  highlight?: boolean;
}

interface BulletListProps {
  items: BulletItem[];
  accent?: AccentKey;
  stagger?: number;
  delay?: number;
}

// 순차 등장 리스트 (씬 3 팟 목록, 씬 20 교훈 등)
export const BulletList: React.FC<BulletListProps> = ({
  items,
  accent = "info",
  stagger = 6,
  delay = 0,
}) => {
  const accentColors = getAccent(accent);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: spacing.md,
      }}
    >
      {items.map((item, idx) => (
        <BulletItemRow
          key={idx}
          item={item}
          accent={accentColors}
          delay={delay + idx * stagger}
        />
      ))}
    </div>
  );
};

const BulletItemRow: React.FC<{
  item: BulletItem;
  accent: { base: string; light: string; dim: string };
  delay: number;
}> = ({ item, accent, delay }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame - delay;

  const enter = spring({
    frame: t,
    fps,
    config: motion.spring.soft,
  });
  const opacity = interpolate(t, [0, motion.duration.enter], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const translateX = interpolate(enter, [0, 1], [-20, 0]);

  return (
    <div
      style={{
        opacity,
        transform: `translateX(${translateX}px)`,
        display: "flex",
        alignItems: "center",
        gap: spacing.md,
        padding: item.highlight ? `${spacing.sm}px ${spacing.md}px` : 0,
        backgroundColor: item.highlight ? accent.dim : "transparent",
        borderRadius: item.highlight ? radius.md : 0,
        border: item.highlight ? `1px solid ${accent.base}` : "none",
      }}
    >
      <div
        style={{
          width: 32,
          height: 32,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: typography.size.body,
          color: accent.base,
          flexShrink: 0,
        }}
      >
        {item.icon ?? "•"}
      </div>
      <div
        style={{
          fontSize: typography.size.body,
          fontWeight: item.highlight
            ? typography.weight.semibold
            : typography.weight.regular,
          color: colors.text.primary,
          lineHeight: typography.lineHeight.normal,
        }}
      >
        {item.text}
      </div>
    </div>
  );
};
