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

  const isSatisficing = visualData.term === "Satisficing";
  const DEF_START = isSatisficing ? 90 : 0;

  // Satisfy + Suffice intro (only for Satisficing)
  const satisfyProg = spring({ frame: frame - 10, fps, config: { damping: 12, stiffness: 60, mass: 1 } });
  const plusProg = spring({ frame: frame - 25, fps, config: { damping: 10, stiffness: 80, mass: 1 } });
  const sufficeProg = spring({ frame: frame - 40, fps, config: { damping: 12, stiffness: 60, mass: 1 } });
  const introFadeOut = interpolate(frame, [60, 85], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Normal Definition animations (delayed by DEF_START for Satisficing)
  const termScale = spring({
    frame: frame - DEF_START,
    fps,
    config: { damping: 8, stiffness: 80, mass: 1.2 },
  });

  const underlineWidth = spring({
    frame: frame - (12 + DEF_START),
    fps,
    config: { damping: 15, stiffness: 100, mass: 1 },
  });

  const fullProgress = spring({
    frame: frame - (20 + DEF_START),
    fps,
    config: { damping: 20, stiffness: 100, mass: 1 },
  });
  const fullOpacity = interpolate(fullProgress, [0, 1], [0, 1]);
  const fullY = interpolate(fullProgress, [0, 1], [15, 0]);

  const defProgress = spring({
    frame: frame - (35 + DEF_START),
    fps,
    config: { damping: 20, stiffness: 100, mass: 1 },
  });
  const defOpacity = interpolate(defProgress, [0, 1], [0, 1]);
  const defY = interpolate(defProgress, [0, 1], [20, 0]);

  const defLines = visualData.definition.split("\n");

  // Definition content fades in after intro
  const defContentOpacity = isSatisficing
    ? interpolate(frame, [85, 95], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : 1;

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
        position: "relative",
      }}
    >
      {/* Phase 1: Satisfy + Suffice intro (Satisficing only) */}
      {isSatisficing && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            opacity: introFadeOut,
            pointerEvents: "none",
            zIndex: 10,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
            <div
              style={{
                fontFamily,
                fontSize: 80,
                fontWeight: 800,
                color: accentColor,
                opacity: satisfyProg,
                transform: `translateX(${interpolate(satisfyProg, [0, 1], [-80, 0])}px)`,
              }}
            >
              Satisfy
            </div>
            <div
              style={{
                fontFamily,
                fontSize: 60,
                fontWeight: 900,
                color: "rgba(255,255,255,0.5)",
                opacity: plusProg,
                transform: `scale(${interpolate(plusProg, [0, 1], [0.3, 1])})`,
              }}
            >
              +
            </div>
            <div
              style={{
                fontFamily,
                fontSize: 80,
                fontWeight: 800,
                color: accentColor,
                opacity: sufficeProg,
                transform: `translateX(${interpolate(sufficeProg, [0, 1], [80, 0])}px)`,
              }}
            >
              Suffice
            </div>
          </div>
        </div>
      )}

      {/* Phase 2: Normal Definition content */}
      <div
        style={{
          opacity: defContentOpacity,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <div style={{ position: "relative" }}>
          {visualData.decorations?.map((emoji, i) => {
            const positions = [
              { top: -30, left: -100 }, { top: -40, right: -100 },
              { top: 20, left: -140 }, { top: 30, right: -130 },
              { bottom: -30, left: -80 }, { bottom: -20, right: -90 },
            ];
            const pos = positions[i % positions.length];
            const decoDelay = 10 + DEF_START + i * 5;
            const decoProgress = spring({ frame: frame - decoDelay, fps, config: { damping: 8, stiffness: 120, mass: 0.8 } });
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
                  filter: `drop-shadow(0 0 10px ${accentColor}44)`,
                }}
              >
                {emoji}
              </div>
            );
          })}
          <div
            style={{
              fontFamily,
              fontSize: 110,
              fontWeight: 800,
              letterSpacing: "-0.02em",
              transform: `scale(${termScale})`,
              textAlign: "center",
              background: `linear-gradient(135deg, #ffffff, ${accentColor})`,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              filter: `drop-shadow(0 0 40px ${accentColor}44)`,
            } as any}
          >
            {visualData.term}
          </div>
        </div>

        {/* Underline */}
        <div
          style={{
            width: interpolate(underlineWidth, [0, 1], [0, 280]),
            height: 6,
            background: `linear-gradient(90deg, ${accentColor}00, ${accentColor}, ${accentColor}00)`,
            marginTop: 16,
            marginBottom: 16,
            borderRadius: 3,
            boxShadow: `0 0 20px ${accentColor}88`,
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

        {/* Definition box */}
        <div
          style={{
            position: "relative",
            background: "rgba(255,255,255,0.04)",
            border: `1px solid ${accentColor}30`,
            borderRadius: 20,
            padding: "36px 64px",
            maxWidth: 800,
            backdropFilter: "blur(16px)",
            boxShadow: `0 0 40px ${accentColor}10, inset 0 1px 0 rgba(255,255,255,0.06)`,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 0,
              left: "10%",
              width: "80%",
              height: 2,
              background: `linear-gradient(90deg, transparent, ${accentColor}66, transparent)`,
            }}
          />
          {defLines.map((line, i) => (
            <div
              key={i}
              style={{
                fontFamily,
                fontSize: 34,
                fontWeight: 500,
                color: "rgba(255,255,255,0.85)",
                lineHeight: 1.9,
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
    </div>
  );
};
