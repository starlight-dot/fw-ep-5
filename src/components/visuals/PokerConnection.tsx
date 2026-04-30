import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

interface PokerConnectionProps {
  visualData?: any;
  accentColor: string;
}

const RULES = [
  { triggerEmoji: "💥", trigger: "배드빗", emoji: "🔥", feeling: "분노", feelingColor: "#ef4444" },
  { triggerEmoji: "💰", trigger: "큰 팟", emoji: "😨", feeling: "긴장", feelingColor: "#3b82f6" },
  { triggerEmoji: "📉", trigger: "연패", emoji: "😞", feeling: "자책", feelingColor: "#8b5cf6" },
];

export const PokerConnection: React.FC<PokerConnectionProps> = ({
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const ruleProgresses = RULES.map((_, i) =>
    spring({
      frame: frame - (15 + i * 25),
      fps,
      config: { damping: 14, stiffness: 60, mass: 1 },
    })
  );

  const bottomProgress = spring({
    frame: frame - 560,
    fps,
    config: { damping: 12, stiffness: 50, mass: 1.3 },
  });

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        gap: 24,
      }}
    >
      {/* Emotion rule cards */}
      {RULES.map((rule, i) => {
        const p = ruleProgresses[i];
        return (
          <div
            key={i}
            style={{
              width: 680,
              padding: "28px 40px",
              background: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: 20,
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 30,
              opacity: interpolate(p, [0, 1], [0, 1]),
              transform: `translateY(${interpolate(p, [0, 1], [40, 0])}px)`,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
              }}
            >
              <div style={{ fontSize: 40, lineHeight: 1 }}>{rule.triggerEmoji}</div>
              <div
                style={{
                  fontFamily,
                  fontSize: 32,
                  fontWeight: 600,
                  color: "rgba(255,255,255,0.85)",
                }}
              >
                {rule.trigger}
              </div>
            </div>
            <div
              style={{
                fontFamily,
                fontSize: 36,
                fontWeight: 900,
                color: accentColor,
              }}
            >
              →
            </div>
            <div style={{ fontSize: 52, lineHeight: 1 }}>{rule.emoji}</div>
            <div
              style={{
                fontFamily,
                fontSize: 36,
                fontWeight: 700,
                color: (rule as any).feelingColor || "#fff",
              }}
            >
              {rule.feeling}
            </div>
          </div>
        );
      })}

      {/* Divider line */}
      <div
        style={{
          width: 500,
          height: 2,
          background: `linear-gradient(90deg, transparent, ${accentColor}66, transparent)`,
          marginTop: 20,
          opacity: interpolate(bottomProgress, [0, 1], [0, 1]),
        }}
      />

      {/* Bottom highlight text */}
      <div
        style={{
          fontFamily,
          fontSize: 48,
          fontWeight: 700,
          color: accentColor,
          textAlign: "center",
          marginTop: 24,
          opacity: interpolate(bottomProgress, [0, 1], [0, 1]),
          transform: `translateY(${interpolate(bottomProgress, [0, 1], [15, 0])}px)`,
          textShadow: `0 0 20px ${accentColor}44`,
        }}
      >
        감정이 먼저 온 게 아니라, 규칙이 먼저 있었다
      </div>
    </div>
  );
};
