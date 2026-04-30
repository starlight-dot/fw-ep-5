import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

interface EmotionWrapperProps {
  visualData?: any;
  accentColor: string;
}

const EMOTIONS = [
  {
    emoji: "🔥",
    label: "분노",
    color: "#ef4444",
    bg: "rgba(239,68,68,0.08)",
    border: "rgba(239,68,68,0.3)",
    wrapped: '"이건 용기야"',
    delay: 10,
  },
  {
    emoji: "😨",
    label: "두려움",
    color: "#3b82f6",
    bg: "rgba(59,130,246,0.08)",
    border: "rgba(59,130,246,0.3)",
    wrapped: '"이건 신중함이야"',
    delay: 70,
  },
  {
    emoji: "😞",
    label: "자기혐오",
    color: "#8b5cf6",
    bg: "rgba(139,92,246,0.08)",
    border: "rgba(139,92,246,0.3)",
    wrapped: '"다음엔 잘할 수 있어"',
    delay: 130,
  },
];

export const EmotionWrapper: React.FC<EmotionWrapperProps> = ({
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const bottomProgress = spring({
    frame: frame - 528,
    fps,
    config: { damping: 12, stiffness: 50, mass: 1.3 },
  });

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 32,
        width: "100%",
        paddingTop: 60,
      }}
    >
      {EMOTIONS.map((emo, i) => {
        const p = spring({
          frame: frame - emo.delay,
          fps,
          config: { damping: 14, stiffness: 60, mass: 1.2 },
        });

        return (
          <div
            key={i}
            style={{
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              width: 860,
              height: 130,
              borderRadius: 20,
              padding: "0 36px",
              background: emo.bg,
              border: `2px solid ${emo.border}`,
              opacity: interpolate(p, [0, 1], [0, 1]),
              transform: `translateX(${interpolate(p, [0, 1], [-60, 0])}px)`,
            }}
          >
            {/* Left: emoji + label */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
                minWidth: 200,
              }}
            >
              <div style={{ fontSize: 52, lineHeight: 1 }}>{emo.emoji}</div>
              <div
                style={{
                  fontFamily,
                  fontSize: 40,
                  fontWeight: 700,
                  color: emo.color,
                }}
              >
                {emo.label}
              </div>
            </div>

            {/* Arrow */}
            <div
              style={{
                fontFamily,
                fontSize: 36,
                fontWeight: 800,
                color: "rgba(255,255,255,0.3)",
                margin: "0 30px",
              }}
            >
              →
            </div>

            {/* Right: wrapped name */}
            <div
              style={{
                fontFamily,
                fontSize: 38,
                fontWeight: 700,
                color: "rgba(255,255,255,0.85)",
              }}
            >
              {emo.wrapped}
            </div>
          </div>
        );
      })}

      {/* Bottom highlight */}
      <div
        style={{
          fontFamily,
          fontSize: 46,
          fontWeight: 900,
          color: accentColor,
          textAlign: "center",
          textShadow: `0 0 30px ${accentColor}88`,
          marginTop: 30,
          opacity: interpolate(bottomProgress, [0, 1], [0, 1]),
          transform: `translateY(${interpolate(bottomProgress, [0, 1], [20, 0])}px)`,
        }}
      >
        ❌ 포장은 치명적인 독 ❌
      </div>
    </div>
  );
};
