import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

interface MosesChoiceProps {
  visualData: {
    left: { label: string; subtext?: string };
    right: { label: string; subtext?: string };
    selected: "left" | "right";
  };
  accentColor: string;
  startFrame?: number;
}

export const MosesChoice: React.FC<MosesChoiceProps> = ({
  visualData,
  accentColor,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame() - startFrame;
  const { fps } = useVideoConfig();

  const SELECT_DELAY = 120;

  const leftIn = spring({
    frame: frame - 10,
    fps,
    config: { damping: 12, stiffness: 90, mass: 1 },
  });
  const rightIn = spring({
    frame: frame - 30,
    fps,
    config: { damping: 12, stiffness: 90, mass: 1 },
  });

  const selectProgress = spring({
    frame: frame - SELECT_DELAY,
    fps,
    config: { damping: 14, stiffness: 80, mass: 1 },
  });

  const renderSide = (
    side: "left" | "right",
    data: { label: string; subtext?: string },
    appearProgress: number,
    fromX: number,
  ) => {
    const isSelected = visualData.selected === side;
    const opacity = interpolate(appearProgress, [0, 1], [0, 1]);
    const translateX = interpolate(appearProgress, [0, 1], [fromX, 0]);

    const selectScale = isSelected
      ? interpolate(selectProgress, [0, 1], [1, 1.06])
      : interpolate(selectProgress, [0, 1], [1, 0.95]);
    const selectOpacity = isSelected ? 1 : interpolate(selectProgress, [0, 1], [1, 0.35]);
    const selectColor = isSelected ? accentColor : "rgba(255,255,255,0.35)";
    const borderGlow = isSelected
      ? interpolate(selectProgress, [0, 1], [0, 1])
      : 0;

    return (
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 28,
          padding: "60px 36px",
          opacity: opacity * selectOpacity,
          transform: `translateX(${translateX}px) scale(${selectScale})`,
          borderRadius: 32,
          background: isSelected
            ? `linear-gradient(135deg, ${accentColor}22, ${accentColor}0a)`
            : "rgba(255,255,255,0.04)",
          border: `2px solid ${isSelected ? accentColor : "rgba(255,255,255,0.15)"}`,
          boxShadow: isSelected
            ? `0 0 ${40 + borderGlow * 40}px ${accentColor}${isSelected ? "66" : "22"}, inset 0 0 40px ${accentColor}22`
            : "none",
          minHeight: 380,
          maxWidth: 560,
        }}
      >
        <div
          style={{
            fontFamily,
            fontSize: 44,
            fontWeight: 800,
            color: selectColor,
            textAlign: "center",
            lineHeight: 1.4,
            letterSpacing: "-0.02em",
            textShadow: isSelected ? `0 0 30px ${accentColor}55` : "none",
            whiteSpace: "pre-line",
          }}
        >
          {data.label}
        </div>
        {data.subtext && (
          <div
            style={{
              fontFamily,
              fontSize: 28,
              fontWeight: 500,
              color: isSelected ? "rgba(255,255,255,0.85)" : "rgba(255,255,255,0.4)",
              textAlign: "center",
            }}
          >
            {data.subtext}
          </div>
        )}
        {isSelected && (
          <div
            style={{
              fontFamily,
              fontSize: 28,
              fontWeight: 900,
              color: accentColor,
              marginTop: 10,
              letterSpacing: "0.1em",
              opacity: interpolate(selectProgress, [0, 1], [0, 1]),
              textShadow: `0 0 20px ${accentColor}88`,
            }}
          >
            ✓ CHOSEN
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
        alignItems: "center",
        justifyContent: "center",
        gap: 36,
        padding: "20px 40px",
      }}
    >
      {renderSide("left", visualData.left, leftIn, -60)}
      <div
        style={{
          fontFamily,
          fontSize: 64,
          fontWeight: 900,
          color: "rgba(255,255,255,0.3)",
          letterSpacing: "-0.05em",
        }}
      >
        OR
      </div>
      {renderSide("right", visualData.right, rightIn, 60)}
    </div>
  );
};
