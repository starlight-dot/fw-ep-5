import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

interface ExodusTimelineProps {
  visualData: {
    steps: Array<{
      icon: string;
      label: string;
      desc?: string;
    }>;
  };
  accentColor: string;
  startFrame?: number;
}

export const ExodusTimeline: React.FC<ExodusTimelineProps> = ({
  visualData,
  accentColor,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame() - startFrame;
  const { fps } = useVideoConfig();

  const steps = visualData.steps;
  const STEP_H = 130;
  const STEP_GAP = 24;
  const TOTAL_H = steps.length * STEP_H + (steps.length - 1) * STEP_GAP;

  const lineProgress = spring({
    frame: frame - 10,
    fps,
    config: { damping: 20, stiffness: 60, mass: 1.5 },
  });
  const lineHeight = interpolate(lineProgress, [0, 1], [0, TOTAL_H]);

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px 40px",
      }}
    >
      <div
        style={{
          position: "relative",
          width: 620,
          height: TOTAL_H + 40,
        }}
      >
        {/* Vertical line */}
        <div
          style={{
            position: "absolute",
            left: 65,
            top: 20,
            width: 4,
            height: lineHeight,
            background: `linear-gradient(180deg, ${accentColor}00, ${accentColor}, ${accentColor})`,
            borderRadius: 2,
            boxShadow: `0 0 16px ${accentColor}88`,
          }}
        />

        {steps.map((step, i) => {
          const delay = 25 + i * 22;
          const p = spring({
            frame: frame - delay,
            fps,
            config: { damping: 12, stiffness: 90, mass: 1 },
          });
          const opacity = interpolate(p, [0, 1], [0, 1]);
          const translateX = interpolate(p, [0, 1], [-30, 0]);
          const circleScale = spring({
            frame: frame - (delay - 4),
            fps,
            config: { damping: 10, stiffness: 140, mass: 0.8 },
          });

          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: 0,
                top: i * (STEP_H + STEP_GAP),
                display: "flex",
                alignItems: "center",
                gap: 36,
                opacity,
                transform: `translateX(${translateX}px)`,
              }}
            >
              {/* Circle with icon */}
              <div
                style={{
                  width: 130,
                  height: 130,
                  borderRadius: "50%",
                  background: `radial-gradient(circle, ${accentColor}33, ${accentColor}0a)`,
                  border: `3px solid ${accentColor}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 64,
                  transform: `scale(${circleScale})`,
                  boxShadow: `0 0 24px ${accentColor}66`,
                  zIndex: 2,
                }}
              >
                {step.icon}
              </div>

              {/* Text */}
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <div
                  style={{
                    fontFamily,
                    fontSize: 44,
                    fontWeight: 800,
                    color: "#ffffff",
                    letterSpacing: "-0.02em",
                    textShadow: `0 2px 8px rgba(0,0,0,0.5)`,
                  }}
                >
                  {step.label}
                </div>
                {step.desc && (
                  <div
                    style={{
                      fontFamily,
                      fontSize: 26,
                      fontWeight: 400,
                      color: "rgba(255,255,255,0.7)",
                    }}
                  >
                    {step.desc}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
