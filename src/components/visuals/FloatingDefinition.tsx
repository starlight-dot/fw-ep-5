import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

interface FloatingDefinitionProps {
  visualData: {
    steps: Array<{
      num: string;
      label: string;
      desc?: string;
    }>;
  };
  accentColor: string;
}

export const FloatingDefinition: React.FC<FloatingDefinitionProps> = ({
  visualData,
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const steps = visualData.steps;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 16,
        padding: "20px 40px",
      }}
    >
      {steps.map((step, i) => {
        const delay = 15 + i * 30;
        const p = spring({
          frame: frame - delay,
          fps,
          config: { damping: 12, stiffness: 90, mass: 0.9 },
        });
        const opacity = interpolate(p, [0, 1], [0, 1]);
        const translateY = interpolate(p, [0, 1], [20, 0]);
        const isLast = i === steps.length - 1;

        const arrowP = spring({
          frame: frame - (delay + 15),
          fps,
          config: { damping: 14, stiffness: 100, mass: 1 },
        });
        const arrowOpacity = interpolate(arrowP, [0, 1], [0, 1]);

        return (
          <React.Fragment key={i}>
            <div
              style={{
                width: "100%",
                maxWidth: 900,
                display: "flex",
                alignItems: "center",
                gap: 24,
                padding: "20px 32px",
                background: isLast
                  ? `linear-gradient(135deg, ${accentColor}22, ${accentColor}0a)`
                  : "rgba(255,255,255,0.05)",
                border: `2px solid ${isLast ? accentColor : "rgba(255,255,255,0.12)"}`,
                borderRadius: 16,
                boxShadow: isLast ? `0 0 40px ${accentColor}55` : "none",
                opacity,
                transform: `translateY(${translateY}px)`,
              }}
            >
              <div
                style={{
                  width: 60,
                  height: 60,
                  borderRadius: "50%",
                  background: isLast ? accentColor : "rgba(255,255,255,0.08)",
                  border: `2px solid ${isLast ? accentColor : "rgba(255,255,255,0.3)"}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily,
                  fontSize: 30,
                  fontWeight: 900,
                  color: isLast ? "#0f172a" : "#ffffff",
                  flexShrink: 0,
                }}
              >
                {step.num}
              </div>
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    fontFamily,
                    fontSize: 32,
                    fontWeight: 800,
                    color: isLast ? accentColor : "#ffffff",
                    letterSpacing: "-0.02em",
                    textShadow: isLast ? `0 0 16px ${accentColor}66` : "none",
                  }}
                >
                  {step.label}
                </div>
                {step.desc && (
                  <div
                    style={{
                      fontFamily,
                      fontSize: 22,
                      fontWeight: 500,
                      color: "rgba(255,255,255,0.65)",
                      marginTop: 4,
                    }}
                  >
                    {step.desc}
                  </div>
                )}
              </div>
            </div>
            {i < steps.length - 1 && (
              <div
                style={{
                  fontSize: 28,
                  color: accentColor,
                  opacity: arrowOpacity,
                  filter: `drop-shadow(0 0 6px ${accentColor}66)`,
                  lineHeight: 0.5,
                }}
              >
                ▼
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};
