import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

interface IconGridProps {
  visualData: {
    items: Array<{
      icon: string;
      label: string;
      description?: string;
      color?: string;
    }>;
    compact?: boolean;
    bottomLine?: boolean;
    bottomText?: string;
    bottomTextStartFrame?: number;
  };
  accentColor: string;
}

export const IconGrid: React.FC<IconGridProps> = ({ visualData, accentColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const items = visualData.items;
  const cols = items.length <= 3 ? items.length : 2;
  const compact = visualData.compact;
  const bottomText = visualData.bottomText;
  const bottomTextStart = visualData.bottomTextStartFrame ?? 999;

  // Bottom text animation
  const btProgress = spring({
    frame: frame - bottomTextStart,
    fps,
    config: { damping: 15, stiffness: 80, mass: 1 },
  });
  const btOpacity = interpolate(btProgress, [0, 1], [0, 1]);
  const btTranslateY = interpolate(btProgress, [0, 1], [30, 0]);

  // Line animation (appears slightly before text)
  const lineProgress = spring({
    frame: frame - (bottomTextStart - 8),
    fps,
    config: { damping: 12, stiffness: 100, mass: 0.8 },
  });
  const lineWidth = interpolate(lineProgress, [0, 1], [0, 100]);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        padding: compact ? "0 60px 20px" : "80px 60px 20px",
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "center",
          width: "100%",
          gap: compact ? 36 : 50,
        }}
      >
        {items.map((item, i) => {
          const delay = 10 + i * 30;
          const scaleProgress = spring({
            frame: frame - delay,
            fps,
            config: { damping: 10, stiffness: 120, mass: 0.8 },
          });
          const scale = interpolate(scaleProgress, [0, 1], [0.3, 1]);
          const opacity = interpolate(scaleProgress, [0, 1], [0, 1]);

          const itemColor = item.color || accentColor;
          return (
            <div
              key={i}
              style={{
                width: cols === 2 ? "46%" : `${90 / cols}%`,
                padding: compact ? "44px 16px" : "60px 20px",
                borderRadius: compact ? 16 : 20,
                backgroundColor: `${itemColor}15`,
                border: `2px solid ${itemColor}40`,
                transform: `scale(${scale})`,
                opacity,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: compact ? 10 : 18,
              }}
            >
              <div style={{ fontSize: compact ? 64 : 80 }}>{item.icon}</div>
              <div
                style={{
                  fontFamily,
                  fontSize: compact ? 46 : 52,
                  fontWeight: 700,
                  color: itemColor,
                  textAlign: "center",
                }}
              >
                {item.label}
              </div>
              {item.description && (
                <div
                  style={{
                    fontFamily,
                    fontSize: compact ? 28 : 30,
                    fontWeight: 400,
                    color: "rgba(255,255,255,0.6)",
                    textAlign: "center",
                  }}
                >
                  {item.description}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {visualData.bottomLine && (
        <div
          style={{
            width: `${lineWidth}%`,
            maxWidth: 600,
            height: 6,
            background: `linear-gradient(90deg, ${accentColor}00, ${accentColor}, ${accentColor}00)`,
            marginTop: 56,
            borderRadius: 3,
          }}
        />
      )}

      {bottomText && (
        <div
          style={{
            fontFamily,
            fontSize: 50,
            fontWeight: 600,
            color: "rgba(255,255,255,0.9)",
            textAlign: "center",
            marginTop: 44,
            opacity: btOpacity,
            transform: `translateY(${btTranslateY}px)`,
            textShadow: `0 0 30px ${accentColor}66`,
            lineHeight: 1.5,
          }}
        >
          {bottomText.split("\n").map((line, i) => (
            <div key={i}>{line}</div>
          ))}
        </div>
      )}
    </div>
  );
};
