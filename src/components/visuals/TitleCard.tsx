import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

interface TitleCardProps {
  visualData: {
    title: string;
    subtitle?: string;
  };
  accentColor: string;
  startFrame?: number;
}

export const TitleCard: React.FC<TitleCardProps> = ({
  visualData,
  accentColor,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame() - startFrame;
  const { fps } = useVideoConfig();

  const titleP = spring({
    frame: frame - 5,
    fps,
    config: { damping: 10, stiffness: 70, mass: 1.3 },
  });
  const titleOp = interpolate(titleP, [0, 1], [0, 1]);
  const titleScale = interpolate(titleP, [0, 1], [0.8, 1]);

  const subP = spring({
    frame: frame - 32,
    fps,
    config: { damping: 14, stiffness: 70, mass: 1 },
  });
  const subOp = interpolate(subP, [0, 1], [0, 1]);
  const subY = interpolate(subP, [0, 1], [14, 0]);

  const lineWidth = interpolate(frame, [20, 50], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 80px",
        position: "relative",
      }}
    >
      {/* Radial glow */}
      <div
        style={{
          position: "absolute",
          width: 1000,
          height: 1000,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${accentColor}14, transparent)`,
          filter: "blur(100px)",
          zIndex: 0,
        }}
      />

      <div
        style={{
          fontFamily,
          fontSize: 88,
          fontWeight: 900,
          color: "#ffffff",
          textAlign: "center",
          letterSpacing: "-0.02em",
          opacity: titleOp,
          transform: `scale(${titleScale})`,
          textShadow: `0 0 60px ${accentColor}66, 0 0 120px ${accentColor}33, 0 4px 12px rgba(0,0,0,0.6)`,
          lineHeight: 1.2,
          zIndex: 1,
        }}
      >
        {visualData.title.split("\n").map((line, i) => (
          <div key={i}>{line}</div>
        ))}
      </div>

      <div
        style={{
          width: `${lineWidth}%`,
          maxWidth: 640,
          height: 8,
          background: `linear-gradient(90deg, ${accentColor}00, ${accentColor}, ${accentColor}00)`,
          borderRadius: 4,
          boxShadow: `0 0 24px ${accentColor}88`,
          marginTop: 28,
          marginBottom: 28,
          zIndex: 1,
        }}
      />

      {visualData.subtitle && (
        <div
          style={{
            fontFamily,
            fontSize: 40,
            fontWeight: 400,
            color: "rgba(255,255,255,0.75)",
            textAlign: "center",
            opacity: subOp,
            transform: `translateY(${subY}px)`,
            letterSpacing: "0.02em",
            zIndex: 1,
          }}
        >
          {visualData.subtitle}
        </div>
      )}
    </AbsoluteFill>
  );
};
