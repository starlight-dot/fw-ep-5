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
