import React from "react";
import {
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

interface HighlightProps {
  visualData: {
    text: string;
    highlightColor?: string;
    sub?: string;
    icon?: string;
    iconX?: boolean;
    iconXDelay?: number;
    icons?: string[];
    bubbles?: { left: string; right: string };
    secondText?: string;
    secondDelay?: number;
    badge?: string;
    decorations?: string[];
    backgroundImage?: string;
  };
  accentColor: string;
}

export const Highlight: React.FC<HighlightProps> = ({ visualData, accentColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const textProgress = spring({
    frame: frame - 5,
    fps,
    config: { damping: 10, stiffness: 80, mass: 1.2 },
  });
  const textScale = interpolate(textProgress, [0, 1], [0.8, 1]);
  const textOpacity = interpolate(textProgress, [0, 1], [0, 1]);

  const underlineWidth = interpolate(frame, [20, 50], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const secondDelay = visualData.secondDelay ?? 40;
  const secondProgress = spring({
    frame: frame - secondDelay,
    fps,
    config: { damping: 12, stiffness: 80, mass: 1 },
  });
  const secondOpacity = interpolate(secondProgress, [0, 1], [0, 1]);
  const secondY = interpolate(secondProgress, [0, 1], [20, 0]);

  const secondUnderlineWidth = interpolate(frame, [secondDelay + 20, secondDelay + 50], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const badgeProgress = spring({
    frame: frame - (secondDelay + 35),
    fps,
    config: { damping: 10, stiffness: 120, mass: 0.8 },
  });
  const badgeScale = interpolate(badgeProgress, [0, 1], [0.3, 1]);
  const badgeOpacity = interpolate(badgeProgress, [0, 1], [0, 1]);

  const subProgress = spring({
    frame: frame - 40,
    fps,
    config: { damping: 15, stiffness: 80, mass: 1 },
  });
  const subY = interpolate(subProgress, [0, 1], [20, 0]);
  const subOpacity = interpolate(subProgress, [0, 1], [0, 1]);

  const iconProgress = spring({
    frame: frame - 3,
    fps,
    config: { damping: 12, stiffness: 100, mass: 0.8 },
  });
  const iconScale = interpolate(iconProgress, [0, 1], [0.5, 1]);
  const iconOpacity = interpolate(iconProgress, [0, 1], [0, 1]);

  const xDelay = visualData.iconXDelay ?? 30;
  const xProgress = spring({
    frame: frame - xDelay,
    fps,
    config: { damping: 10, stiffness: 120, mass: 0.8 },
  });
  const xScale = interpolate(xProgress, [0, 1], [0.3, 1]);
  const xOpacity = interpolate(xProgress, [0, 1], [0, 1]);



  const leftBubble = spring({
    frame: frame - 15,
    fps,
    config: { damping: 12, stiffness: 80, mass: 1 },
  });
  const leftBubbleX = interpolate(leftBubble, [0, 1], [-40, 0]);
  const leftBubbleOpacity = interpolate(leftBubble, [0, 1], [0, 1]);

  const rightBubble = spring({
    frame: frame - 25,
    fps,
    config: { damping: 12, stiffness: 80, mass: 1 },
  });
  const rightBubbleX = interpolate(rightBubble, [0, 1], [40, 0]);
  const rightBubbleOpacity = interpolate(rightBubble, [0, 1], [0, 1]);

  const lines = visualData.text.split("\n");
  const color = visualData.highlightColor || accentColor;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        gap: 16,
        padding: "0 80px",
      }}
    >
      {visualData.icons && visualData.icons.length >= 2 && (
        <div style={{ display: "flex", alignItems: "center", gap: 60, marginBottom: 20 }}>
          {visualData.icons.map((icon, i) => {
            const iconDelay = 5 + i * 12;
            const p = spring({
              frame: frame - iconDelay,
              fps,
              config: { damping: 12, stiffness: 100, mass: 0.8 },
            });
            const s = interpolate(p, [0, 1], [0.5, 1]);
            const o = interpolate(p, [0, 1], [0, 1]);
            return (
              <Img
                key={i}
                src={staticFile(icon)}
                style={{
                  height: 160,
                  transform: `scale(${s})`,
                  opacity: o,
                }}
              />
            );
          })}
        </div>
      )}
      {visualData.icon && (
        <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 20 }}>
          <Img
            src={staticFile(visualData.icon)}
            style={{
              height: 200,
              transform: `scale(${iconScale})`,
              opacity: iconOpacity,
            }}
          />
          {visualData.iconX && (
            <div
              style={{
                position: "absolute",
                top: "50%",
                left: "50%",
                fontSize: 90,
                fontWeight: 900,
                color: "#ef4444",
                transform: `translate(-50%, -50%) scale(${xScale})`,
                opacity: xOpacity,
                textShadow: "0 0 30px rgba(239,68,68,0.6)",
              }}
            >
              FOLD
            </div>
          )}
        </div>
      )}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 100,
          width: "100%",
        }}
      >
        {visualData.bubbles && (
          <div
            style={{
              position: "relative",
              transform: `translateX(${leftBubbleX}px)`,
              opacity: leftBubbleOpacity,
            }}
          >
            <div
              style={{
                fontFamily,
                fontSize: 42,
                fontWeight: 700,
                color: "rgba(255,255,255,0.85)",
                backgroundColor: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.15)",
                borderRadius: "50%",
                padding: "60px 65px",
                whiteSpace: "nowrap",
              }}
            >
              {visualData.bubbles.left}
            </div>
            <div style={{
              position: "absolute", bottom: -20, right: 12,
              width: 28, height: 28, borderRadius: "50%",
              backgroundColor: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(255,255,255,0.15)",
            }} />
            <div style={{
              position: "absolute", bottom: -38, right: -4,
              width: 18, height: 18, borderRadius: "50%",
              backgroundColor: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(255,255,255,0.15)",
            }} />
          </div>
        )}
        <div
          style={{
            position: "relative",
            transform: `scale(${textScale})`,
            opacity: textOpacity,
            textAlign: "center",
          }}
        >
          {visualData.decorations && visualData.decorations.map((emoji, i) => {
            const positions = [
              { top: -50, left: -80 },
              { top: -40, right: -70 },
              { top: 10, left: -100 },
              { top: 20, right: -90 },
              { bottom: -40, left: -60 },
              { bottom: -50, right: -50 },
              { top: -60, left: 60 },
              { bottom: -30, right: 80 },
            ];
            const pos = positions[i % positions.length];
            const decoDelay = 8 + i * 4;
            const decoProgress = spring({
              frame: frame - decoDelay,
              fps,
              config: { damping: 10, stiffness: 80, mass: 0.8 },
            });
            const decoScale = interpolate(decoProgress, [0, 1], [0, 1]);
            const decoOpacity = interpolate(decoProgress, [0, 1], [0, 0.9]);
            const floatY = Math.sin((frame + i * 20) * 0.06) * 6;

            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  fontSize: 38 + (i % 3) * 8,
                  ...pos,
                  transform: `scale(${decoScale}) translateY(${floatY}px)`,
                  opacity: decoOpacity,
                }}
              >
                {emoji}
              </div>
            );
          })}
          {lines.map((line, i) => (
            <div
              key={i}
              style={{
                fontFamily,
                fontSize: 80,
                fontWeight: 800,
                color: "#ffffff",
                lineHeight: 1.8,
                letterSpacing: "-0.02em",
              }}
            >
              {line}
            </div>
          ))}
        </div>
        {visualData.bubbles && (
          <div
            style={{
              position: "relative",
              transform: `translateX(${rightBubbleX}px)`,
              opacity: rightBubbleOpacity,
            }}
          >
            <div
              style={{
                fontFamily,
                fontSize: 42,
                fontWeight: 700,
                color: "rgba(255,255,255,0.85)",
                backgroundColor: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.15)",
                borderRadius: "50%",
                padding: "60px 65px",
                whiteSpace: "nowrap",
              }}
            >
              {visualData.bubbles.right}
            </div>
            <div style={{
              position: "absolute", bottom: -20, left: 12,
              width: 28, height: 28, borderRadius: "50%",
              backgroundColor: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(255,255,255,0.15)",
            }} />
            <div style={{
              position: "absolute", bottom: -38, left: -4,
              width: 18, height: 18, borderRadius: "50%",
              backgroundColor: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(255,255,255,0.15)",
            }} />
          </div>
        )}
      </div>

      {!visualData.secondText && (
        <div
          style={{
            width: `${underlineWidth}%`,
            maxWidth: 600,
            height: 6,
            background: `linear-gradient(90deg, ${color}00, ${color}, ${color}00)`,
            borderRadius: 3,
            marginTop: 10,
          }}
        />
      )}

      {visualData.secondText && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 20,
            marginTop: 150,
            transform: `translateY(${secondY}px)`,
            opacity: secondOpacity,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div
              style={{
                fontFamily,
                fontSize: 64,
                fontWeight: 800,
                color: color,
                textAlign: "center",
                whiteSpace: "nowrap",
              }}
            >
              {visualData.secondText}
            </div>
            <svg
              style={{ width: "100%", height: 24, marginTop: 4, overflow: "visible" }}
              viewBox="0 0 500 24"
              preserveAspectRatio="none"
            >
              <path
                d="M 3,14 C 30,8 55,18 90,10 C 125,3 155,16 195,9 C 235,2 260,17 305,11 C 345,5 375,18 415,8 C 445,3 475,15 497,10"
                fill="none"
                stroke="#ef4444"
                strokeWidth="6"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="540"
                strokeDashoffset={interpolate(frame, [secondDelay + 10, secondDelay + 25], [540, 0], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                })}
                style={{ filter: "drop-shadow(0 0 3px rgba(239,68,68,0.4))" }}
              />
              <path
                d="M 8,16 C 40,10 70,19 100,12 C 140,5 170,18 210,11 C 250,4 285,17 320,12 C 360,7 390,19 430,10 C 460,5 485,14 495,12"
                fill="none"
                stroke="#ef4444"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.4"
                strokeDasharray="540"
                strokeDashoffset={interpolate(frame, [secondDelay + 13, secondDelay + 28], [540, 0], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                })}
              />
            </svg>
          </div>
          {visualData.badge && (
            <div
              style={{
                position: "relative",
                alignSelf: "flex-end",
                transform: `scale(${badgeScale}) translate(-20px, -8px)`,
                opacity: badgeOpacity,
                whiteSpace: "nowrap",
                padding: "14px 24px",
              }}
            >
              <svg
                style={{
                  position: "absolute",
                  top: "-10%",
                  left: "-10%",
                  width: "120%",
                  height: "120%",
                  overflow: "visible",
                }}
                viewBox="0 0 120 60"
              >
                <path
                  d="M 18,30 C 20,12 40,4 62,5 C 84,6 108,14 110,30 C 112,46 88,56 62,55 C 36,54 12,48 14,32 C 16,20 38,10 58,8"
                  fill="none"
                  stroke="#ef4444"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray="400"
                  strokeDashoffset={interpolate(frame, [secondDelay + 35, secondDelay + 60], [400, 0], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  })}
                  style={{
                    filter: "drop-shadow(0 0 4px rgba(239,68,68,0.5))",
                  }}
                />
              </svg>
              <span
                style={{
                  fontFamily,
                  fontSize: 36,
                  fontWeight: 800,
                  color: color,
                  position: "relative",
                }}
              >
                {visualData.badge}
              </span>
            </div>
          )}
        </div>
      )}

      {visualData.sub && (
        <div
          style={{
            fontFamily,
            fontSize: 50,
            fontWeight: 600,
            color: "rgba(255,255,255,0.7)",
            textAlign: "center",
            marginTop: 16,
            transform: `translateY(${subY}px)`,
            opacity: subOpacity,
          }}
        >
          {visualData.sub}
        </div>
      )}
    </div>
  );
};
