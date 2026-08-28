import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
  staticFile,
} from "remotion";
import { fontFamily } from "../../Root";

interface ProcessFlowProps {
  visualData: {
    steps: (string | { text: string; color: string; connector?: string })[];
    startFrame?: number;
    sectionTitle?: string;
    sectionImage?: string;
    blinkFrames?: number[];
    blinkCount?: number;
    blinkInterval?: number;
  };
  accentColor: string;
}

export const ProcessFlow: React.FC<ProcessFlowProps> = ({ visualData, accentColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const steps = visualData.steps;
  const STEP_INTERVAL = Math.round(fps * 1.5); // 1.5 seconds between each step
  const baseDelay = visualData.startFrame ?? 10;

  const sectionTitle = visualData.sectionTitle;
  const titleDelay = baseDelay - Math.round(fps * 0.5);
  const titleProgress = spring({
    frame: frame - titleDelay,
    fps,
    config: { damping: 18, stiffness: 80, mass: 1 },
  });
  const titleOpacity = interpolate(titleProgress, [0, 1], [0, 1]);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        gap: 30,
        padding: "0 30px",
      }}
    >
      {(sectionTitle || visualData.sectionImage) && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 16,
            opacity: titleOpacity,
          }}
        >
          {visualData.sectionImage && (
            <img
              src={staticFile(visualData.sectionImage)}
              style={{
                width: 160,
                height: 160,
                borderRadius: "50%",
                objectFit: "cover",
                objectPosition: "center 10%",
                border: "4px solid #e8b84a",
                boxShadow: "0 0 30px rgba(232,184,74,0.4)",
              }}
            />
          )}
          {sectionTitle && (
            <div
              style={{
                fontFamily,
                fontSize: 48,
                fontWeight: 900,
                color: "#e8b84a",
                letterSpacing: "0.06em",
                textShadow: "0 0 50px rgba(232, 184, 74, 0.5), 0 0 100px rgba(232, 184, 74, 0.2), 0 4px 12px rgba(0,0,0,0.8)",
              }}
            >
              {sectionTitle}
            </div>
          )}
        </div>
      )}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 28,
        }}
      >
      {steps.map((step, i) => {
        const stepText = typeof step === "string" ? step : step.text;
        const isLast = i === steps.length - 1;

        const delay = baseDelay + i * STEP_INTERVAL;

        // Fade in animation
        const fadeProgress = spring({
          frame: frame - delay,
          fps,
          config: { damping: 18, stiffness: 80, mass: 1 },
        });
        const opacity = interpolate(fadeProgress, [0, 1], [0, 1]);
        const translateY = interpolate(fadeProgress, [0, 1], [20, 0]);

        // Last item emphasis: scale pulse after appearing
        let emphasisScale = 1;
        if (isLast) {
          const emphasisDelay = delay + Math.round(fps * 0.6);
          const pulse = spring({
            frame: frame - emphasisDelay,
            fps,
            config: { damping: 8, stiffness: 150, mass: 0.6 },
          });
          emphasisScale = interpolate(pulse, [0, 1], [1, 1.1]);
        }

        // Last item glow
        const glowIntensity = isLast && fadeProgress > 0.8
          ? interpolate(fadeProgress, [0.8, 1], [0, 1], { extrapolateRight: "clamp" })
          : 0;

        // Arrow fade in (between steps)
        const arrowDelay = delay + Math.round(STEP_INTERVAL * 0.5);
        const arrowProgress = spring({
          frame: frame - arrowDelay,
          fps,
          config: { damping: 15, stiffness: 120, mass: 0.8 },
        });
        const arrowOpacity = interpolate(arrowProgress, [0, 1], [0, 0.7]);
        const arrowX = interpolate(arrowProgress, [0, 1], [-10, 0]);

        const lines = stepText.split("\n");

        return (
          <React.Fragment key={i}>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                width: 300,
                height: 160,
                padding: "20px 24px",
                borderRadius: 16,
                backgroundColor: isLast
                  ? `${accentColor}40`
                  : `${accentColor}18`,
                border: `2px solid ${accentColor}${isLast ? "cc" : "60"}`,
                boxShadow: glowIntensity > 0
                  ? `0 0 ${20 + glowIntensity * 40}px ${accentColor}88, inset 0 0 ${10 + glowIntensity * 20}px ${accentColor}22`
                  : "none",
                transform: `translateY(${translateY}px) scale(${emphasisScale})`,
                opacity,
                textAlign: "center",
              }}
            >
              <div
                style={{
                  fontFamily,
                  fontSize: 32,
                  fontWeight: 800,
                  color: "white",
                  marginBottom: lines.length > 1 ? 14 : 0,
                  textShadow: isLast && glowIntensity > 0
                    ? `0 0 20px ${accentColor}aa`
                    : "none",
                }}
              >
                {lines[0]}
              </div>
              {lines.length > 1 && (
                <div
                  style={{
                    fontFamily,
                    fontSize: 24,
                    fontWeight: 400,
                    color: "rgba(255,255,255,0.55)",
                    lineHeight: 1.5,
                  }}
                >
                  {lines.slice(1).map((l, li) => (
                    <div key={li}>{l}</div>
                  ))}
                </div>
              )}
            </div>
            {i < steps.length - 1 && (() => {
              const nextStep = steps[i + 1];
              const connector = typeof nextStep === "object" && nextStep.connector;
              return connector === "=" ? (
                <div
                  style={{
                    opacity: arrowOpacity,
                    transform: `translateX(${arrowX}px)`,
                    fontFamily,
                    fontSize: 48,
                    fontWeight: 800,
                    color: "rgba(255,255,255,0.5)",
                  }}
                >
                  =
                </div>
              ) : (
                <div
                  style={{
                    opacity: arrowOpacity,
                    transform: `translateX(${arrowX}px)`,
                  }}
                >
                  <svg width="32" height="24" viewBox="0 0 32 24">
                    <path
                      d="M2 12h24M20 4l8 8-8 8"
                      stroke={`${accentColor}88`}
                      strokeWidth="3"
                      fill="none"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              );
            })()}
          </React.Fragment>
        );
      })}
      </div>
    </div>
  );
};
