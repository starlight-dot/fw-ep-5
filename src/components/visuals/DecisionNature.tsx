import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

interface DecisionNatureProps {
  visualData: {
    negatives: string[];
    positive: string;
    spectrum: {
      left: { label: string; arrow: string; color: string };
      right: { label: string; arrow: string; color: string };
    };
  };
  accentColor: string;
  startFrame?: number;
}

export const DecisionNature: React.FC<DecisionNatureProps> = ({
  visualData,
  accentColor,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame() - startFrame;
  const { fps } = useVideoConfig();

  const POSITIVE_IN = 80;
  const SPECTRUM_IN = 180;

  const positiveP = spring({
    frame: frame - POSITIVE_IN,
    fps,
    config: { damping: 12, stiffness: 80, mass: 1 },
  });
  const positiveOp = interpolate(positiveP, [0, 1], [0, 1]);
  const positiveScale = interpolate(positiveP, [0, 1], [0.85, 1]);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 22,
        padding: "20px 40px",
      }}
    >
      {/* Negatives */}
      <div style={{ display: "flex", gap: 18 }}>
        {visualData.negatives.map((neg, i) => {
          const delay = 10 + i * 20;
          const p = spring({
            frame: frame - delay,
            fps,
            config: { damping: 12, stiffness: 90, mass: 1 },
          });
          const op = interpolate(p, [0, 1], [0, 1]);
          const y = interpolate(p, [0, 1], [14, 0]);
          const fade = interpolate(
            frame,
            [POSITIVE_IN - 10, POSITIVE_IN + 10],
            [1, 0.35],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
          );
          return (
            <div
              key={i}
              style={{
                padding: "14px 26px",
                background: "rgba(239,68,68,0.1)",
                border: "2px solid rgba(239,68,68,0.35)",
                borderRadius: 12,
                fontFamily,
                fontSize: 28,
                fontWeight: 700,
                color: "rgba(255,255,255,0.7)",
                opacity: op * fade,
                transform: `translateY(${y}px)`,
              }}
            >
              {neg}
            </div>
          );
        })}
      </div>

      {/* Positive */}
      <div
        style={{
          padding: "22px 40px",
          background: `linear-gradient(135deg, ${accentColor}22, ${accentColor}0a)`,
          border: `2px solid ${accentColor}`,
          borderRadius: 16,
          boxShadow: `0 0 40px ${accentColor}55`,
          opacity: positiveOp,
          transform: `scale(${positiveScale})`,
        }}
      >
        <div
          style={{
            fontFamily,
            fontSize: 20,
            fontWeight: 700,
            color: accentColor,
            letterSpacing: "0.15em",
            textAlign: "center",
            marginBottom: 6,
          }}
        >
          오히려
        </div>
        <div
          style={{
            fontFamily,
            fontSize: 48,
            fontWeight: 900,
            color: "#ffffff",
            textAlign: "center",
            letterSpacing: "-0.02em",
            textShadow: `0 0 20px ${accentColor}66`,
          }}
        >
          {visualData.positive}
        </div>
      </div>

      {/* Spectrum */}
      <div
        style={{
          display: "flex",
          alignItems: "stretch",
          gap: 20,
          width: "100%",
          maxWidth: 1100,
          marginTop: 14,
        }}
      >
        <SpectrumSide
          side={visualData.spectrum.left}
          delay={SPECTRUM_IN}
          isGold={false}
          accentColor={accentColor}
          startFrame={startFrame}
        />
        <SpectrumSide
          side={visualData.spectrum.right}
          delay={SPECTRUM_IN + 30}
          isGold={true}
          accentColor={accentColor}
          startFrame={startFrame}
        />
      </div>
    </div>
  );
};

const SpectrumSide: React.FC<{
  side: { label: string; arrow: string; color: string };
  delay: number;
  isGold: boolean;
  accentColor: string;
  startFrame?: number;
}> = ({ side, delay, isGold, accentColor, startFrame = 0 }) => {
  const frame = useCurrentFrame() - startFrame;
  const { fps } = useVideoConfig();

  const p = spring({
    frame: frame - delay,
    fps,
    config: { damping: 12, stiffness: 80, mass: 1 },
  });
  const op = interpolate(p, [0, 1], [0, 1]);
  const x = interpolate(p, [0, 1], [isGold ? 30 : -30, 0]);

  const color = isGold ? accentColor : "rgba(255,255,255,0.6)";

  return (
    <div
      style={{
        flex: 1,
        padding: "20px 24px",
        background: isGold
          ? `linear-gradient(135deg, ${accentColor}18, ${accentColor}06)`
          : "rgba(255,255,255,0.04)",
        border: `2px solid ${isGold ? accentColor : "rgba(255,255,255,0.15)"}`,
        borderRadius: 16,
        display: "flex",
        flexDirection: "column",
        gap: 10,
        opacity: op,
        transform: `translateX(${x}px)`,
        boxShadow: isGold ? `0 0 30px ${accentColor}44` : "none",
      }}
    >
      <div
        style={{
          fontFamily,
          fontSize: 26,
          fontWeight: 800,
          color: color,
          textAlign: "center",
          letterSpacing: "-0.01em",
        }}
      >
        {side.label}
      </div>
      <div
        style={{
          fontFamily,
          fontSize: 20,
          fontWeight: 600,
          color: isGold ? "#ffffff" : "rgba(255,255,255,0.5)",
          textAlign: "center",
        }}
      >
        ↓
      </div>
      <div
        style={{
          fontFamily,
          fontSize: 24,
          fontWeight: 800,
          color: isGold ? "#ffffff" : "rgba(255,255,255,0.55)",
          textAlign: "center",
          letterSpacing: "-0.01em",
          textShadow: isGold ? `0 0 15px ${accentColor}66` : "none",
        }}
      >
        {side.arrow}
      </div>
    </div>
  );
};
