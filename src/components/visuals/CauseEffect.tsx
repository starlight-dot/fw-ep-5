import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

interface CauseEffectProps {
  visualData: {
    cause: string;
    effects: string[];
    causeColor?: string;
  };
  accentColor: string;
}

export const CauseEffect: React.FC<CauseEffectProps> = ({
  visualData,
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const causeScale = spring({
    frame,
    fps,
    config: { damping: 10, stiffness: 80, mass: 1.2 },
  });

  const arrowProgress = spring({
    frame: frame - 20,
    fps,
    config: { damping: 15, stiffness: 100, mass: 1 },
  });
  const arrowWidth = interpolate(arrowProgress, [0, 1], [0, 200]);
  const arrowOpacity = interpolate(arrowProgress, [0, 1], [0, 1]);

  const causeColor = visualData.causeColor || accentColor;

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        padding: "20px 40px",
        gap: 130,
      }}
    >
      {/* Cause */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 22,
          transform: `scale(${causeScale})`,
        }}
      >
        <div
          style={{
            fontFamily,
            fontSize: 42,
            fontWeight: 700,
            color: causeColor,
            textAlign: "center",
          }}
        >
          원인
        </div>
        <div
          style={{
            backgroundColor: `${causeColor}15`,
            border: `2px solid ${causeColor}50`,
            borderRadius: 20,
            padding: "50px 55px",
            maxWidth: 450,
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontFamily,
              fontSize: 40,
              fontWeight: 600,
              color: "rgba(255,255,255,0.9)",
            }}
          >
            {visualData.cause}
          </div>
        </div>
      </div>

      {/* Arrow */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          opacity: arrowOpacity,
          marginTop: 95,
        }}
      >
        <div
          style={{
            width: arrowWidth,
            height: 3,
            backgroundColor: accentColor,
            borderRadius: 2,
          }}
        />
        <div
          style={{
            width: 0,
            height: 0,
            borderTop: "10px solid transparent",
            borderBottom: "10px solid transparent",
            borderLeft: `16px solid ${accentColor}`,
          }}
        />
      </div>

      {/* Effects */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 22,
        }}
      >
        <div
          style={{
            fontFamily,
            fontSize: 42,
            fontWeight: 700,
            color: accentColor,
            textAlign: "center",
            opacity: arrowOpacity,
          }}
        >
          결과
        </div>
        {visualData.effects.map((effect, i) => {
          const effectDelay = 30 + i * 10;
          const effectProgress = spring({
            frame: frame - effectDelay,
            fps,
            config: { damping: 14, stiffness: 100, mass: 1 },
          });
          const effectX = interpolate(effectProgress, [0, 1], [60, 0]);
          const effectOpacity = interpolate(effectProgress, [0, 1], [0, 1]);

          return (
            <div
              key={i}
              style={{
                backgroundColor: `${accentColor}10`,
                border: `1px solid ${accentColor}30`,
                borderRadius: 14,
                padding: "24px 40px",
                transform: `translateX(${effectX}px)`,
                opacity: effectOpacity,
              }}
            >
              <div
                style={{
                  fontFamily,
                  fontSize: 36,
                  fontWeight: 600,
                  color: "rgba(255,255,255,0.9)",
                  textAlign: "center",
                }}
              >
                {effect}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
