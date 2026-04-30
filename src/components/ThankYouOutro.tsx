import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const FILL = "#FF3B3B";
const NEUTRAL = "#FFFFFF";

const IMG_SIZE = 440;
const PULSE_DELAYS = [0, 30, 60];

export const ThankYouOutro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const imageScale = spring({
    frame,
    fps,
    from: 0.5,
    to: 1,
    config: { damping: 12, mass: 0.6, stiffness: 160 },
  });
  const imageOpacity = interpolate(frame, [0, 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const textOpacity = interpolate(frame, [60, 120], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const textY = interpolate(frame, [60, 120], [30, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0C0F14",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 80,
      }}
    >
      {/* 중앙 이미지 + 펄스 링 */}
      <div
        style={{
          position: "relative",
          width: IMG_SIZE,
          height: IMG_SIZE,
          opacity: imageOpacity,
          transform: `scale(${imageScale})`,
        }}
      >
        {/* 펄스 링 3개 */}
        {PULSE_DELAYS.map((delay) => {
          const phase = ((frame + delay) % 90) / 90;
          const ringScale = 1 + phase * 0.5;
          const ringOpacity = 1 - phase;
          return (
            <div
              key={delay}
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: "50%",
                border: `4px solid ${FILL}`,
                transform: `scale(${ringScale})`,
                opacity: ringOpacity * 0.6,
                pointerEvents: "none",
              }}
            />
          );
        })}

        {/* 이미지 */}
        <img
          src={staticFile("jake.png")}
          alt="thank you"
          style={{
            width: "100%",
            height: "100%",
            borderRadius: "50%",
            objectFit: "cover",
            border: `4px solid ${NEUTRAL}`,
            boxShadow: "0 0 48px rgba(255, 59, 59, 0.6)",
          }}
        />
      </div>

      {/* 감사합니다 */}
      <div
        style={{
          fontSize: 96,
          fontWeight: 800,
          color: NEUTRAL,
          opacity: textOpacity,
          transform: `translateY(${textY}px)`,
          textShadow:
            "0 0 32px rgba(255, 255, 255, 0.5), 0 0 18px rgba(255, 59, 59, 0.6)",
          letterSpacing: "-0.02em",
        }}
      >
        감사합니다
      </div>
    </AbsoluteFill>
  );
};
