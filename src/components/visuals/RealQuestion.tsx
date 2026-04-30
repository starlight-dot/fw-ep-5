import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

interface RealQuestionProps {
  visualData: {
    wrongQuestion: string;
    rightQuestion: string;
    questionMark?: string;
  };
  accentColor: string;
  startFrame?: number;
}

export const RealQuestion: React.FC<RealQuestionProps> = ({
  visualData,
  accentColor,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame() - startFrame;
  const { fps } = useVideoConfig();

  const WRONG_IN = 10;
  const CROSS_OUT = 90;
  const RIGHT_IN = 150;

  const wrongP = spring({
    frame: frame - WRONG_IN,
    fps,
    config: { damping: 14, stiffness: 80, mass: 1 },
  });
  const wrongOp = interpolate(wrongP, [0, 1], [0, 1]);
  const wrongY = interpolate(wrongP, [0, 1], [16, 0]);

  const crossP = spring({
    frame: frame - CROSS_OUT,
    fps,
    config: { damping: 10, stiffness: 130, mass: 0.8 },
  });
  const crossScale = interpolate(crossP, [0, 1], [0, 1]);
  const crossOp = interpolate(crossP, [0, 1], [0, 1]);
  const wrongFade = interpolate(frame, [CROSS_OUT + 10, CROSS_OUT + 30], [1, 0.25], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const rightP = spring({
    frame: frame - RIGHT_IN,
    fps,
    config: { damping: 12, stiffness: 75, mass: 1.2 },
  });
  const rightOp = interpolate(rightP, [0, 1], [0, 1]);
  const rightScale = interpolate(rightP, [0, 1], [0.85, 1]);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 50,
        padding: "20px 60px",
        position: "relative",
      }}
    >
      {/* Glow */}
      <div
        style={{
          position: "absolute",
          width: 700,
          height: 700,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${accentColor}18, transparent)`,
          filter: "blur(80px)",
          zIndex: 0,
        }}
      />

      {/* Wrong */}
      <div
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          gap: 20,
          opacity: wrongOp * wrongFade,
          transform: `translateY(${wrongY}px)`,
          zIndex: 1,
        }}
      >
        <div
          style={{
            fontFamily,
            fontSize: 52,
            fontWeight: 700,
            color: "rgba(255,255,255,0.5)",
            textAlign: "center",
            letterSpacing: "-0.02em",
            position: "relative",
            padding: "16px 32px",
          }}
        >
          {visualData.wrongQuestion}
          {/* Strike through */}
          <div
            style={{
              position: "absolute",
              left: "5%",
              right: "5%",
              top: "50%",
              height: 5,
              background: "#ef4444",
              borderRadius: 3,
              transform: `scaleX(${crossScale})`,
              transformOrigin: "left",
              opacity: crossOp,
              boxShadow: "0 0 10px rgba(239,68,68,0.6)",
            }}
          />
        </div>
        <div
          style={{
            fontSize: 56,
            color: "#ef4444",
            transform: `scale(${crossScale})`,
            opacity: crossOp,
            filter: "drop-shadow(0 0 12px rgba(239,68,68,0.6))",
          }}
        >
          ❌
        </div>
      </div>

      {/* Divider */}
      <div
        style={{
          fontFamily,
          fontSize: 22,
          fontWeight: 700,
          color: accentColor,
          letterSpacing: "0.3em",
          opacity: interpolate(frame, [RIGHT_IN - 20, RIGHT_IN], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          zIndex: 1,
        }}
      >
        진짜 질문은
      </div>

      {/* Right */}
      <div
        style={{
          padding: "36px 48px",
          background: `linear-gradient(135deg, ${accentColor}22, ${accentColor}0a)`,
          border: `3px solid ${accentColor}`,
          borderRadius: 24,
          boxShadow: `0 0 60px ${accentColor}55, inset 0 0 40px ${accentColor}22`,
          opacity: rightOp,
          transform: `scale(${rightScale})`,
          zIndex: 1,
          maxWidth: 1000,
        }}
      >
        <div
          style={{
            fontFamily,
            fontSize: 60,
            fontWeight: 900,
            color: accentColor,
            textAlign: "center",
            lineHeight: 1.3,
            letterSpacing: "-0.02em",
            whiteSpace: "pre-line",
            textShadow: `0 0 30px ${accentColor}88`,
          }}
        >
          {visualData.rightQuestion}
        </div>
      </div>
    </div>
  );
};
