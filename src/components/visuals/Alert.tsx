import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

interface AlertProps {
  visualData: {
    icon?: string;
    title: string;
    message?: string;
    text?: string;
    items?: string[];
  };
  accentColor: string;
  startFrame?: number;
}

export const Alert: React.FC<AlertProps> = ({ visualData, accentColor, startFrame = 0 }) => {
  const frame = useCurrentFrame() - startFrame;
  const { fps } = useVideoConfig();
  const icon = visualData.icon ?? "⚠️";
  const message = visualData.message ?? visualData.text ?? "";

  const shakeProgress = interpolate(frame, [3, 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const shakeX =
    shakeProgress < 1
      ? Math.sin(frame * 3) * 14 * (1 - shakeProgress)
      : 0;

  const boxProgress = spring({
    frame: frame - 12,
    fps,
    config: { damping: 10, stiffness: 100, mass: 1 },
  });
  const boxScale = interpolate(boxProgress, [0, 1], [0.7, 1]);
  const boxOpacity = interpolate(boxProgress, [0, 1], [0, 1]);

  const textProgress = spring({
    frame: frame - 25,
    fps,
    config: { damping: 15, stiffness: 100, mass: 1 },
  });
  const textOpacity = interpolate(textProgress, [0, 1], [0, 1]);
  const textY = interpolate(textProgress, [0, 1], [15, 0]);

  const lines = message.split("\n");
  const items = visualData.items ?? [];

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        padding: "0 40px",
      }}
    >
      {/* Icon with glow background + shake */}
      <div
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 24,
          transform: `translateX(${shakeX}px)`,
        }}
      >
        <div
          style={{
            position: "absolute",
            width: 160,
            height: 160,
            borderRadius: "50%",
            background: `${accentColor}20`,
            filter: "blur(30px)",
          }}
        />
        <div style={{ fontSize: 120, position: "relative", zIndex: 1 }}>
          {icon}
        </div>
      </div>

      {/* Alert box with glassmorphism */}
      <div
        style={{
          position: "relative",
          maxWidth: 800,
          width: "100%",
          padding: "48px 60px",
          borderRadius: 24,
          background: `linear-gradient(135deg, ${accentColor}18, ${accentColor}08)`,
          border: `2px solid ${accentColor}60`,
          transform: `scale(${boxScale})`,
          opacity: boxOpacity,
          boxShadow: `0 0 60px ${accentColor}25, inset 0 1px 0 rgba(255,255,255,0.08)`,
          backdropFilter: "blur(20px)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 20,
          overflow: "hidden",
        }}
      >
        {/* Top accent line */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: "10%",
            width: "80%",
            height: 2,
            background: `linear-gradient(90deg, transparent, ${accentColor}, transparent)`,
          }}
        />

        <div
          style={{
            fontFamily,
            fontSize: 48,
            fontWeight: 800,
            background: `linear-gradient(135deg, ${accentColor}, #ffffff)`,
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          } as any}
        >
          {visualData.title}
        </div>

        <div
          style={{
            transform: `translateY(${textY}px)`,
            opacity: textOpacity,
            textAlign: "center",
          }}
        >
          {lines.map((line, i) => (
            <div
              key={i}
              style={{
                fontFamily,
                fontSize: 44,
                fontWeight: 800,
                color: "#ffffff",
                lineHeight: 1.5,
                letterSpacing: "-0.02em",
                textShadow: `0 0 18px ${accentColor}66`,
              }}
            >
              {line}
            </div>
          ))}
        </div>

        {items.length > 0 && (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 10,
              width: "100%",
              marginTop: 8,
            }}
          >
            {items.map((item, i) => {
              const delay = 35 + i * 16;
              const p = spring({
                frame: frame - delay,
                fps,
                config: { damping: 12, stiffness: 100, mass: 0.9 },
              });
              const op = interpolate(p, [0, 1], [0, 1]);
              const x = interpolate(p, [0, 1], [-20, 0]);
              return (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 14,
                    padding: "12px 20px",
                    background: "rgba(255,255,255,0.05)",
                    borderRadius: 10,
                    border: "1px solid rgba(255,255,255,0.1)",
                    opacity: op,
                    transform: `translateX(${x}px)`,
                  }}
                >
                  <span style={{ color: accentColor, fontSize: 24, fontWeight: 900 }}>▸</span>
                  <div
                    style={{
                      fontFamily,
                      fontSize: 26,
                      fontWeight: 600,
                      color: "rgba(255,255,255,0.88)",
                      letterSpacing: "-0.01em",
                    }}
                  >
                    {item}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
