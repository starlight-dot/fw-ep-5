import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

interface ProcessFlowProps {
  visualData: {
    steps: (string | { text: string; color: string; connector?: string })[];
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

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        gap: 28,
        padding: "0 30px",
      }}
    >
      {steps.map((step, i) => {
        const stepText = typeof step === "string" ? step : step.text;
        const stepColor = typeof step === "string" ? accentColor : step.color;

        const delay = 10 + i * 10;
        const boxProgress = spring({
          frame: frame - delay,
          fps,
          config: { damping: 12, stiffness: 100, mass: 0.8 },
        });
        const scale = interpolate(boxProgress, [0, 1], [0.5, 1]);
        const opacity = interpolate(boxProgress, [0, 1], [0, 1]);

        const arrowDelay = delay + 5;
        const arrowProgress = spring({
          frame: frame - arrowDelay,
          fps,
          config: { damping: 15, stiffness: 120, mass: 0.8 },
        });
        const arrowOpacity = interpolate(arrowProgress, [0, 1], [0, 1]);
        const arrowX = interpolate(arrowProgress, [0, 1], [-10, 0]);

        const lines = stepText.split("\n");
        const total = steps.length;
        const bgAlpha = Math.round(0x18 + (0x40 - 0x18) * (i / Math.max(total - 1, 1))).toString(16).padStart(2, "0");
        const borderAlpha = Math.round(0x30 + (0xFF - 0x30) * (i / Math.max(total - 1, 1))).toString(16).padStart(2, "0");

        // Blink effect
        let blink = 0;
        const blinkStart = visualData.blinkFrames?.[i];
        const blinkCount = visualData.blinkCount ?? 3;
        const blinkInterval = visualData.blinkInterval ?? 30;
        if (blinkStart !== undefined) {
          for (let b = 0; b < blinkCount; b++) {
            const t = frame - (blinkStart + b * blinkInterval);
            if (t >= 0 && t < 20) {
              blink = Math.max(blink, interpolate(t, [0, 6, 14, 20], [0, 1, 1, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }));
            }
          }
        }
        const blinkBorder = blink > 0 ? `2px solid rgba(255,255,255,${0.3 + blink * 0.7})` : `2px solid ${stepColor}${borderAlpha}`;
        const blinkShadow = blink > 0 ? `0 0 ${20 + blink * 30}px ${stepColor}88` : "none";

        return (
          <React.Fragment key={i}>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                minWidth: 270,
                maxWidth: 340,
                padding: "38px 34px",
                borderRadius: 16,
                backgroundColor: `${stepColor}${bgAlpha}`,
                border: blinkBorder,
                boxShadow: blinkShadow,
                transform: `scale(${scale + blink * 0.05})`,
                opacity,
                textAlign: "center",
              }}
            >
              <div
                style={{
                  fontFamily,
                  fontSize: 38,
                  fontWeight: 800,
                  color: stepColor,
                  marginBottom: lines.length > 1 ? 8 : 0,
                }}
              >
                {lines[0]}
              </div>
              {lines.length > 1 && (
                <div
                  style={{
                    fontFamily,
                    fontSize: 30,
                    fontWeight: 400,
                    color: "rgba(255,255,255,0.7)",
                    lineHeight: 1.3,
                  }}
                >
                  {lines.slice(1).join("\n")}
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
                      stroke="rgba(255,255,255,0.5)"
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
  );
};
