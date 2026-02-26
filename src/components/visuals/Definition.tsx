import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

interface DefinitionProps {
  visualData: {
    term: string;
    full?: string;
    definition: string;
    decorations?: string[];
  };
  accentColor: string;
}

export const Definition: React.FC<DefinitionProps> = ({
  visualData,
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const termScale = spring({
    frame,
    fps,
    config: { damping: 8, stiffness: 80, mass: 1.2 },
  });

  const underlineWidth = spring({
    frame: frame - 12,
    fps,
    config: { damping: 15, stiffness: 100, mass: 1 },
  });

  const fullProgress = spring({
    frame: frame - 20,
    fps,
    config: { damping: 20, stiffness: 100, mass: 1 },
  });
  const fullOpacity = interpolate(fullProgress, [0, 1], [0, 1]);
  const fullY = interpolate(fullProgress, [0, 1], [15, 0]);

  const defProgress = spring({
    frame: frame - 35,
    fps,
    config: { damping: 20, stiffness: 100, mass: 1 },
  });
  const defOpacity = interpolate(defProgress, [0, 1], [0, 1]);
  const defY = interpolate(defProgress, [0, 1], [20, 0]);

  const defLines = visualData.definition.split("\n");

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        padding: "0 80px",
      }}
    >
      <div style={{ position: "relative" }}>
        {visualData.decorations?.map((emoji, i) => {
          const positions = [
            { top: -30, left: -100 },
            { top: -40, right: -100 },
            { top: 20, left: -140 },
            { top: 30, right: -130 },
            { bottom: -30, left: -80 },
            { bottom: -20, right: -90 },
          ];
          const pos = positions[i % positions.length];
          const decoDelay = 10 + i * 5;
          const decoProgress = spring({
            frame: frame - decoDelay,
            fps,
            config: { damping: 10, stiffness: 80, mass: 0.8 },
          });
          const decoScale = interpolate(decoProgress, [0, 1], [0, 1]);
          const decoOpacity = interpolate(decoProgress, [0, 1], [0, 0.8]);
          const floatY = Math.sin((frame + i * 25) * 0.05) * 8;
          const floatX = Math.cos((frame + i * 15) * 0.04) * 5;

          return (
            <div
              key={i}
              style={{
                position: "absolute",
                fontSize: 40 + (i % 3) * 6,
                ...pos,
                transform: `scale(${decoScale}) translate(${floatX}px, ${floatY}px)`,
                opacity: decoOpacity,
              }}
            >
              {emoji}
            </div>
          );
        })}
        <div
          style={{
            fontFamily,
            fontSize: 120,
            fontWeight: 800,
            color: "#ffffff",
            letterSpacing: "-0.02em",
            transform: `scale(${termScale})`,
            textAlign: "center",
          }}
        >
          {visualData.term}
        </div>
      </div>

      <div
        style={{
          width: interpolate(underlineWidth, [0, 1], [0, 200]),
          height: 4,
          backgroundColor: accentColor,
          marginTop: 16,
          marginBottom: 16,
          borderRadius: 2,
        }}
      />

      {visualData.full && (
        <div
          style={{
            fontFamily,
            fontSize: 36,
            fontWeight: 400,
            color: `${accentColor}cc`,
            opacity: fullOpacity,
            transform: `translateY(${fullY}px)`,
            textAlign: "center",
            marginBottom: 30,
          }}
        >
          {visualData.full}
        </div>
      )}

      <div
        style={{
          backgroundColor: "rgba(255,255,255,0.05)",
          border: `1px solid ${accentColor}30`,
          borderRadius: 16,
          padding: "30px 50px",
          maxWidth: 800,
        }}
      >
        {defLines.map((line, i) => (
          <div
            key={i}
            style={{
              fontFamily,
              fontSize: 32,
              fontWeight: 500,
              color: "rgba(255,255,255,0.85)",
              lineHeight: 1.7,
              textAlign: "center",
              opacity: defOpacity,
              transform: `translateY(${defY}px)`,
            }}
          >
            {line}
          </div>
        ))}
      </div>
    </div>
  );
};
