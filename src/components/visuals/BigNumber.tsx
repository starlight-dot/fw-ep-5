import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

interface BigNumberProps {
  visualData: {
    number: number;
    unit: string;
    label: string;
    secondary?: {
      number: number;
      unit: string;
      label: string;
      showCheck?: boolean;
      checkFrame?: number;
    };
    comparison?: string;
  };
  accentColor: string;
}

export const BigNumber: React.FC<BigNumberProps> = ({
  visualData,
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const hasComparison = visualData.secondary && visualData.comparison;

  const scaleIn = spring({
    frame,
    fps,
    config: { damping: 10, stiffness: 60, mass: 1.2 },
  });

  const countProgress = interpolate(frame, [8, 8 + fps * 2], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const currentNumber = visualData.number * countProgress;
  const displayNumber =
    visualData.number % 1 !== 0
      ? currentNumber.toFixed(1)
      : Math.round(currentNumber).toLocaleString();

  const labelProgress = spring({
    frame: frame - Math.round(fps * 1.5),
    fps,
    config: { damping: 20, stiffness: 100, mass: 1 },
  });
  const labelY = interpolate(labelProgress, [0, 1], [30, 0]);
  const labelOpacity = interpolate(labelProgress, [0, 1], [0, 1]);

  const glowOpacity = interpolate(
    frame,
    [fps * 2, fps * 2.5, fps * 3],
    [0, 0.6, 0.3],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Secondary number animations
  const secProgress = spring({
    frame: frame - 5,
    fps,
    config: { damping: 10, stiffness: 60, mass: 1.2 },
  });
  const secCountProgress = interpolate(frame, [8, 8 + fps * 2], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const compProgress = spring({
    frame: frame - Math.round(fps * 1),
    fps,
    config: { damping: 12, stiffness: 100, mass: 1 },
  });

  if (hasComparison) {
    const sec = visualData.secondary!;
    const secCurrent = sec.number * secCountProgress;
    const secDisplay =
      sec.number % 1 !== 0
        ? secCurrent.toFixed(1)
        : Math.round(secCurrent).toLocaleString();

    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: "100%",
          height: "100%",
          gap: 60,
        }}
      >
        {/* Secondary (A) - smaller */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            transform: `scale(${secProgress})`,
          }}
        >
          {sec.showCheck && (() => {
            const checkDelay = sec.checkFrame ?? 450;
            const drawProgress = interpolate(
              frame,
              [checkDelay, checkDelay + 8],
              [0, 1],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
            );
            const strokeDash = 120;
            const strokeOffset = strokeDash * (1 - drawProgress);
            const bounceProgress = spring({
              frame: frame - (checkDelay + 6),
              fps,
              config: { damping: 6, stiffness: 150, mass: 0.6 },
            });
            const bounceScale = interpolate(bounceProgress, [0, 1], [0.8, 1]);
            return (
              <div
                style={{
                  marginBottom: 10,
                  transform: `scale(${bounceScale})`,
                  opacity: drawProgress > 0 ? 1 : 0,
                }}
              >
                <svg width="120" height="120" viewBox="0 0 120 120">
                  <path
                    d="M20,58 C26,65 34,73 48,87 C51,80 58,68 68,54 C78,40 88,34 100,28"
                    stroke="#ef4444"
                    strokeWidth="12"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray={strokeDash}
                    strokeDashoffset={strokeOffset}
                    style={{ filter: "drop-shadow(0 0 6px rgba(239,68,68,0.6))" }}
                  />
                  <path
                    d="M24,62 C30,69 37,77 50,90 C53,83 59,71 67,57 C77,43 86,37 97,32"
                    stroke="#ef4444"
                    strokeWidth="8"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity="0.5"
                    strokeDasharray={strokeDash}
                    strokeDashoffset={strokeOffset}
                  />
                  <path
                    d="M18,60 C25,67 32,75 46,85 C49,79 56,66 66,52 C76,38 85,32 98,26"
                    stroke="#ef4444"
                    strokeWidth="5"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity="0.3"
                    strokeDasharray={strokeDash}
                    strokeDashoffset={strokeOffset}
                  />
                </svg>
              </div>
            );
          })()}
          <div
            style={{
              fontFamily,
              fontSize: 120,
              fontWeight: 800,
              color: "rgba(255,255,255,0.5)",
              letterSpacing: "-0.03em",
              lineHeight: 1,
            }}
          >
            {secDisplay}
            <span style={{ fontSize: 60 }}>{sec.unit}</span>
          </div>
          <div
            style={{
              fontFamily,
              fontSize: 32,
              fontWeight: 600,
              color: "rgba(255,255,255,0.4)",
              marginTop: 16,
              transform: `translateY(${labelY}px)`,
              opacity: labelOpacity,
            }}
          >
            {sec.label}
          </div>
        </div>

        {/* Comparison sign */}
        <div
          style={{
            fontFamily,
            fontSize: 90,
            fontWeight: 800,
            color: accentColor,
            opacity: interpolate(compProgress, [0, 1], [0, 1]),
            transform: `scale(${interpolate(compProgress, [0, 1], [0.5, 1])})`,
          }}
        >
          {visualData.comparison}
        </div>

        {/* Primary (B) - bigger */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            transform: `scale(${scaleIn})`,
          }}
        >
          <div
            style={{
              fontFamily,
              fontSize: 200,
              fontWeight: 800,
              color: accentColor,
              letterSpacing: "-0.03em",
              textShadow: `0 0 ${60 * glowOpacity}px ${accentColor}88`,
              lineHeight: 1,
            }}
          >
            {displayNumber}
            <span style={{ fontSize: 100 }}>{visualData.unit}</span>
          </div>
          <div
            style={{
              fontFamily,
              fontSize: 44,
              fontWeight: 600,
              color: "rgba(255,255,255,0.7)",
              marginTop: 20,
              transform: `translateY(${labelY}px)`,
              opacity: labelOpacity,
            }}
          >
            {visualData.label}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        transform: `scale(${scaleIn})`,
      }}
    >
      <div
        style={{
          fontFamily,
          fontSize: 200,
          fontWeight: 800,
          color: accentColor,
          letterSpacing: "-0.03em",
          textShadow: `0 0 ${60 * glowOpacity}px ${accentColor}88`,
          lineHeight: 1,
        }}
      >
        {displayNumber}
        <span style={{ fontSize: 100 }}>{visualData.unit}</span>
      </div>

      <div
        style={{
          fontFamily,
          fontSize: 44,
          fontWeight: 600,
          color: "rgba(255,255,255,0.7)",
          marginTop: 20,
          transform: `translateY(${labelY}px)`,
          opacity: labelOpacity,
        }}
      >
        {visualData.label}
      </div>
    </div>
  );
};
