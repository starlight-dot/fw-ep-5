import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

interface MosesForkProps {
  visualData: {
    quote: string;
    reality: string;
    choiceA: { label: string; subtext?: string };
    choiceB: { label: string; subtext?: string };
    selected: "A" | "B";
  };
  accentColor: string;
  startFrame?: number;
}

export const MosesFork: React.FC<MosesForkProps> = ({
  visualData,
  accentColor,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame() - startFrame;
  const { fps } = useVideoConfig();

  const QUOTE_IN = 10;
  const REALITY_IN = 90;
  const CHOICE_A_IN = 170;
  const CHOICE_B_IN = 200;
  const SELECT_DELAY = 260;

  const quoteP = spring({
    frame: frame - QUOTE_IN,
    fps,
    config: { damping: 12, stiffness: 80, mass: 1 },
  });
  const quoteOp = interpolate(quoteP, [0, 1], [0, 1]);
  const quoteTranslateY = interpolate(quoteP, [0, 1], [20, 0]);

  const quoteFadeOut = interpolate(frame, [REALITY_IN - 20, REALITY_IN + 10], [1, 0.35], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const realityP = spring({
    frame: frame - REALITY_IN,
    fps,
    config: { damping: 14, stiffness: 70, mass: 1 },
  });
  const realityOp = interpolate(realityP, [0, 1], [0, 1]);
  const realityScale = interpolate(realityP, [0, 1], [0.9, 1]);

  const aP = spring({
    frame: frame - CHOICE_A_IN,
    fps,
    config: { damping: 12, stiffness: 90, mass: 1 },
  });
  const bP = spring({
    frame: frame - CHOICE_B_IN,
    fps,
    config: { damping: 12, stiffness: 90, mass: 1 },
  });

  const selectProgress = spring({
    frame: frame - SELECT_DELAY,
    fps,
    config: { damping: 14, stiffness: 80, mass: 1 },
  });

  const renderChoice = (
    key: "A" | "B",
    data: { label: string; subtext?: string },
    appearProg: number,
    fromX: number,
  ) => {
    const isSelected = visualData.selected === key;
    const opacity = interpolate(appearProg, [0, 1], [0, 1]);
    const translateX = interpolate(appearProg, [0, 1], [fromX, 0]);

    const selectOpacity = isSelected
      ? 1
      : interpolate(selectProgress, [0, 1], [1, 0.3]);
    const selectScale = isSelected
      ? interpolate(selectProgress, [0, 1], [1, 1.05])
      : 1;

    return (
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 14,
          padding: "36px 28px",
          opacity: opacity * selectOpacity,
          transform: `translateX(${translateX}px) scale(${selectScale})`,
          borderRadius: 24,
          background: isSelected
            ? `linear-gradient(135deg, ${accentColor}22, ${accentColor}08)`
            : "rgba(255,255,255,0.03)",
          border: `2px solid ${isSelected ? accentColor : "rgba(255,255,255,0.15)"}`,
          boxShadow: isSelected
            ? `0 0 50px ${accentColor}55, inset 0 0 30px ${accentColor}22`
            : "none",
          maxWidth: 460,
        }}
      >
        <div
          style={{
            fontFamily,
            fontSize: 38,
            fontWeight: 800,
            color: isSelected ? accentColor : "rgba(255,255,255,0.5)",
            textAlign: "center",
            letterSpacing: "-0.02em",
            textShadow: isSelected ? `0 0 24px ${accentColor}66` : "none",
          }}
        >
          {data.label}
        </div>
        {data.subtext && (
          <div
            style={{
              fontFamily,
              fontSize: 24,
              fontWeight: 500,
              color: isSelected ? "rgba(255,255,255,0.8)" : "rgba(255,255,255,0.35)",
            }}
          >
            {data.subtext}
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px 40px",
        gap: 40,
      }}
    >
      {/* Quote */}
      <div
        style={{
          position: "relative",
          opacity: quoteOp * quoteFadeOut,
          transform: `translateY(${quoteTranslateY}px)`,
          maxWidth: 900,
          textAlign: "center",
        }}
      >
        <span
          style={{
            position: "absolute",
            top: -40,
            left: -30,
            fontFamily,
            fontSize: 120,
            fontWeight: 900,
            color: accentColor,
            lineHeight: 1,
            opacity: 0.8,
          }}
        >
          “
        </span>
        <div
          style={{
            fontFamily,
            fontSize: 42,
            fontWeight: 700,
            color: "#ffffff",
            lineHeight: 1.4,
            padding: "0 50px",
            textShadow: `0 0 20px ${accentColor}44`,
          }}
        >
          {visualData.quote}
        </div>
        <span
          style={{
            position: "absolute",
            bottom: -80,
            right: -10,
            fontFamily,
            fontSize: 120,
            fontWeight: 900,
            color: accentColor,
            lineHeight: 1,
            opacity: 0.8,
          }}
        >
          ”
        </span>
      </div>

      {/* Reality */}
      <div
        style={{
          fontFamily,
          fontSize: 34,
          fontWeight: 700,
          color: "#ef4444",
          opacity: realityOp,
          transform: `scale(${realityScale})`,
          textShadow: `0 0 20px rgba(239,68,68,0.5)`,
          padding: "12px 32px",
          border: "2px dashed rgba(239,68,68,0.5)",
          borderRadius: 16,
          background: "rgba(239,68,68,0.08)",
        }}
      >
        현실: {visualData.reality}
      </div>

      {/* Choices */}
      <div
        style={{
          display: "flex",
          gap: 30,
          alignItems: "stretch",
          justifyContent: "center",
          width: "100%",
          maxWidth: 1000,
        }}
      >
        {renderChoice("A", visualData.choiceA, aP, -40)}
        {renderChoice("B", visualData.choiceB, bP, 40)}
      </div>
    </div>
  );
};
