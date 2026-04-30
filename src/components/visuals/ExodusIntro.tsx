import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

interface ExodusIntroProps {
  visualData: {
    image: string;
    question: string;
    description: string;
    accentWord?: string;
  };
  accentColor: string;
  startFrame?: number;
}

export const ExodusIntro: React.FC<ExodusIntroProps> = ({
  visualData,
  accentColor,
  startFrame = 0,
}) => {
  const rawFrame = useCurrentFrame();
  const frame = rawFrame - startFrame;
  const { fps } = useVideoConfig();

  // Image: scale + fade in
  const imgP = spring({
    frame: frame - 2,
    fps,
    config: { damping: 16, stiffness: 60, mass: 1.4 },
  });
  const imgOp = interpolate(imgP, [0, 1], [0, 1]);
  const imgScale = interpolate(imgP, [0, 1], [1.08, 1]);

  // Question: fade + slight bounce
  const qP = spring({
    frame: frame - 25,
    fps,
    config: { damping: 12, stiffness: 90, mass: 1 },
  });
  const qOp = interpolate(qP, [0, 1], [0, 1]);
  const qY = interpolate(qP, [0, 1], [14, 0]);

  // Underline sweep
  const lineW = interpolate(frame, [40, 75], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Description: slide up + fade
  const dP = spring({
    frame: frame - 55,
    fps,
    config: { damping: 14, stiffness: 80, mass: 1 },
  });
  const dOp = interpolate(dP, [0, 1], [0, 1]);
  const dY = interpolate(dP, [0, 1], [18, 0]);

  const desc = visualData.description;
  const accent = visualData.accentWord;

  const renderDescription = () => {
    if (accent && desc.includes(accent)) {
      const [before, after] = desc.split(accent);
      return (
        <>
          {before}
          <span style={{ color: accentColor, fontWeight: 800, textShadow: `0 0 18px ${accentColor}66` }}>
            {accent}
          </span>
          {after}
        </>
      );
    }
    return desc;
  };

  return (
    <AbsoluteFill
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "40px 80px 60px",
        gap: 28,
        position: "relative",
      }}
    >
      {/* Radial glow */}
      <div
        style={{
          position: "absolute",
          width: 900,
          height: 900,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${accentColor}14, transparent)`,
          filter: "blur(100px)",
          zIndex: 0,
        }}
      />

      {/* Image (top) */}
      <div
        style={{
          width: 720,
          height: 400,
          overflow: "hidden",
          borderRadius: 20,
          border: `3px solid ${accentColor}66`,
          boxShadow: `0 0 50px ${accentColor}44, 0 10px 40px rgba(0,0,0,0.6)`,
          opacity: imgOp,
          transform: `scale(${imgScale})`,
          zIndex: 1,
          position: "relative",
        }}
      >
        <Img
          src={staticFile(visualData.image)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center",
          }}
        />
        {/* Bottom gradient overlay for smoother blending */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: 80,
            background: "linear-gradient(180deg, transparent 0%, rgba(15,23,42,0.4) 100%)",
          }}
        />
      </div>

      {/* Question */}
      <div
        style={{
          fontFamily,
          fontSize: 78,
          fontWeight: 900,
          color: "#ffffff",
          letterSpacing: "-0.03em",
          textShadow: `0 0 40px ${accentColor}55, 0 4px 16px rgba(0,0,0,0.6)`,
          opacity: qOp,
          transform: `translateY(${qY}px)`,
          lineHeight: 1.2,
          textAlign: "center",
          zIndex: 1,
        }}
      >
        {visualData.question}
      </div>

      {/* Underline */}
      <div
        style={{
          width: `${lineW}%`,
          maxWidth: 300,
          height: 5,
          background: `linear-gradient(90deg, ${accentColor}00, ${accentColor}, ${accentColor}00)`,
          borderRadius: 3,
          boxShadow: `0 0 20px ${accentColor}88`,
          marginTop: -12,
          zIndex: 1,
        }}
      />

      {/* Description */}
      <div
        style={{
          fontFamily,
          fontSize: 40,
          fontWeight: 500,
          color: "rgba(255,255,255,0.92)",
          textAlign: "center",
          lineHeight: 1.5,
          letterSpacing: "-0.015em",
          maxWidth: 1300,
          opacity: dOp,
          transform: `translateY(${dY}px)`,
          textShadow: "0 2px 12px rgba(0,0,0,0.6)",
          zIndex: 1,
          padding: "0 40px",
          whiteSpace: "pre-line",
        }}
      >
        {renderDescription()}
      </div>
    </AbsoluteFill>
  );
};
