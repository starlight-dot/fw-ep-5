import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

interface EmotionFlowProps {
  visualData: {
    emotions: Array<{
      label: string;
      emoji: string;
      color: string;
    }>;
    centerText?: string;
    centerEmoji?: string;
  };
  accentColor: string;
}

export const EmotionFlow: React.FC<EmotionFlowProps> = ({
  visualData,
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const emotions = visualData.emotions;
  const centerText = visualData.centerText || "";
  const centerEmoji = visualData.centerEmoji || "🃏";

  const centerProgress = spring({
    frame: frame - 10,
    fps,
    config: { damping: 12, stiffness: 50, mass: 1.3 },
  });

  const emotionProgresses = emotions.map((_, i) =>
    spring({
      frame: frame - (30 + i * 20),
      fps,
      config: { damping: 12, stiffness: 60, mass: 1 },
    })
  );

  const radius = 240;
  const angleOffset = -Math.PI / 2;
  const outerRingPulse = 1 + Math.sin(frame * 0.03) * 0.08;

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        position: "relative",
      }}
    >
      {/* Connection lines with flowing dash */}
      <svg
        width="600"
        height="600"
        viewBox="-300 -300 600 600"
        style={{
          position: "absolute",
          opacity: interpolate(centerProgress, [0, 1], [0, 0.5]),
        }}
      >
        {emotions.map((_, i) => {
          const angle = angleOffset + (i / emotions.length) * Math.PI * 2;
          const x = Math.cos(angle) * radius;
          const y = Math.sin(angle) * radius;
          return (
            <line
              key={i}
              x1={0}
              y1={0}
              x2={x}
              y2={y}
              stroke={accentColor}
              strokeWidth={2.5}
              strokeDasharray="8 6"
              strokeDashoffset={-frame * 0.5}
              opacity={interpolate(emotionProgresses[i], [0, 1], [0, 0.5])}
            />
          );
        })}
      </svg>

      {/* Outer pulse ring */}
      <div
        style={{
          position: "absolute",
          width: 200,
          height: 200,
          borderRadius: "50%",
          border: `1px solid ${accentColor}20`,
          opacity: interpolate(centerProgress, [0, 1], [0, 0.6]),
          transform: `scale(${outerRingPulse})`,
        }}
      />

      {/* Center */}
      <div
        style={{
          position: "absolute",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 8,
          opacity: interpolate(centerProgress, [0, 1], [0, 1]),
          transform: `scale(${interpolate(centerProgress, [0, 1], [0.5, 1])})`,
          zIndex: 2,
        }}
      >
        <div
          style={{
            width: 160,
            height: 160,
            borderRadius: "50%",
            background: `radial-gradient(circle, ${accentColor}30, ${accentColor}08)`,
            border: `2px solid ${accentColor}60`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 76,
            boxShadow: `0 0 50px ${accentColor}33`,
          }}
        >
          {centerEmoji}
        </div>
        {centerText && (
          <div
            style={{
              fontFamily,
              fontSize: 22,
              fontWeight: 700,
              color: accentColor,
              textShadow: `0 0 15px ${accentColor}44`,
            }}
          >
            {centerText}
          </div>
        )}
      </div>

      {/* Emotion bubbles */}
      {emotions.map((emotion, i) => {
        const p = emotionProgresses[i];
        const angle = angleOffset + (i / emotions.length) * Math.PI * 2;
        const floatX = Math.sin(frame * 0.02 + i * 1.5) * 12;
        const floatY = Math.cos(frame * 0.015 + i * 1.5) * 8;
        const x = Math.cos(angle) * radius + floatX;
        const y = Math.sin(angle) * radius + floatY;
        const pulse = 1 + Math.sin(frame * 0.04 + i * 1.2) * 0.04;

        return (
          <div
            key={i}
            style={{
              position: "absolute",
              transform: `translate(${x}px, ${y}px) scale(${interpolate(p, [0, 1], [0.3, 1]) * pulse})`,
              opacity: interpolate(p, [0, 1], [0, 1]),
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 10,
            }}
          >
            <div
              style={{
                width: 120,
                height: 120,
                borderRadius: "50%",
                background: `${emotion.color}15`,
                border: `2px solid ${emotion.color}60`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 52,
                boxShadow: `0 0 30px ${emotion.color}30`,
              }}
            >
              {emotion.emoji}
            </div>
            <div
              style={{
                fontFamily,
                fontSize: 26,
                fontWeight: 800,
                color: emotion.color,
                textShadow: `0 0 12px ${emotion.color}44`,
              }}
            >
              {emotion.label}
            </div>
          </div>
        );
      })}
    </div>
  );
};
