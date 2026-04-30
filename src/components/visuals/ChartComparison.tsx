import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

interface ChartComparisonProps {
  visualData: {
    left: { label: string; sub?: string; subHighlight?: string; value: number; displayValue?: number; unit?: string; color: string; icon?: string; pulse?: boolean };
    right: { label: string; sub?: string; subHighlight?: string; value: number; displayValue?: number; unit?: string; color: string; icon?: string };
    vsText?: string;
    unit?: string;
    bottomMessage?: string;
    bottomMessageStartFrame?: number;
    stampFrame?: number;
  };
  accentColor: string;
}

export const ChartComparison: React.FC<ChartComparisonProps> = ({
  visualData,
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const SIZE = 360;
  const STROKE = 36;
  const RADIUS = (SIZE - STROKE) / 2;
  const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

  const leftProgress = spring({
    frame: frame - 15,
    fps,
    config: { damping: 25, stiffness: 50, mass: 1.5 },
  });
  const leftFill = interpolate(leftProgress, [0, 1], [0, visualData.left.value / 100]);

  const rightProgress = spring({
    frame: frame - 25,
    fps,
    config: { damping: 25, stiffness: 50, mass: 1.5 },
  });
  const rightFill = interpolate(rightProgress, [0, 1], [0, visualData.right.value / 100]);

  const leftDisplay = visualData.left.displayValue ?? visualData.left.value;
  const rightDisplay = visualData.right.displayValue ?? visualData.right.value;
  const leftUnit = visualData.left.unit ?? visualData.unit ?? "";
  const rightUnit = visualData.right.unit ?? visualData.unit ?? "";

  const leftCount = Math.round(
    interpolate(frame, [15, 55], [0, leftDisplay], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );

  const rightCount = Math.round(
    interpolate(frame, [25, 65], [0, rightDisplay], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );

  const vsProgress = spring({
    frame: frame - 5,
    fps,
    config: { damping: 8, stiffness: 80, mass: 1.5 },
  });
  const vsScale = interpolate(vsProgress, [0, 1], [0, 1]);

  const labelAnim = (delay: number) => {
    const p = spring({
      frame: frame - delay,
      fps,
      config: { damping: 15, stiffness: 100, mass: 1 },
    });
    return {
      opacity: interpolate(p, [0, 1], [0, 1]),
      y: interpolate(p, [0, 1], [15, 0]),
    };
  };
  const leftLabel = labelAnim(10);
  const rightLabel = labelAnim(20);

  // Bottom message animation
  const bmStart = visualData.bottomMessageStartFrame ?? 70;
  const bmProgress = spring({
    frame: frame - bmStart,
    fps,
    config: { damping: 15, stiffness: 80, mass: 1 },
  });
  const bmOpacity = interpolate(bmProgress, [0, 1], [0, 1]);
  const bmY = interpolate(bmProgress, [0, 1], [20, 0]);

  // Stamp (X / ✓) animation
  const stampStart = visualData.stampFrame ?? 999;
  const xStamp = spring({
    frame: frame - stampStart,
    fps,
    config: { damping: 8, stiffness: 200, mass: 1.2 },
  });
  const xScale = interpolate(xStamp, [0, 1], [4, 1]);
  const xOpacity = interpolate(xStamp, [0, 0.3, 1], [0, 1, 1]);

  const checkStamp = spring({
    frame: frame - (stampStart + 10),
    fps,
    config: { damping: 8, stiffness: 200, mass: 1.2 },
  });
  const checkScale = interpolate(checkStamp, [0, 1], [4, 1]);
  const checkOpacity = interpolate(checkStamp, [0, 0.3, 1], [0, 1, 1]);

  // Pulse effect for left side (continuous wobble)
  const pulseLeft = visualData.left.pulse
    ? 1 + Math.sin(frame * 0.15) * 0.025
    : 1;

  // Shake effect for left side (continuous)
  const shakeX = visualData.left.pulse
    ? Math.sin(frame * 0.8) * 3
    : 0;

  const renderCircle = (
    color: string,
    fill: number,
    count: number,
    unit: string,
    label: string,
    sub: string | undefined,
    subHighlight: string | undefined,
    anim: { opacity: number; y: number },
    icon?: string,
    extraScale?: number,
    extraShakeX?: number,
    stamp?: { type: "x" | "check"; scale: number; opacity: number },
  ) => {
    const offset = CIRCUMFERENCE * (1 - fill);
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 20,
          flex: 1,
          transform: `scale(${extraScale ?? 1}) translateX(${extraShakeX ?? 0}px)`,
          position: "relative",
        }}
      >
        {/* Stamp overlay */}
        {stamp && stamp.opacity > 0 && (
          <div
            style={{
              position: "absolute",
              top: 30,
              left: "50%",
              transform: `translateX(-50%) scale(${stamp.scale}) rotate(${stamp.type === "x" ? -12 : 12}deg)`,
              opacity: stamp.opacity,
              fontSize: 160,
              fontWeight: 900,
              color: stamp.type === "x" ? "#ef4444" : "#22c55e",
              textShadow: stamp.type === "x"
                ? "0 0 30px rgba(239,68,68,0.6), 0 4px 8px rgba(0,0,0,0.5)"
                : "0 0 30px rgba(34,197,94,0.6), 0 4px 8px rgba(0,0,0,0.5)",
              zIndex: 10,
              pointerEvents: "none" as const,
              letterSpacing: "0.05em",
            }}
          >
            {stamp.type === "x" ? "✗" : "✓"}
          </div>
        )}
        {/* Icon + Label */}
        <div
          style={{
            fontFamily,
            fontSize: 42,
            fontWeight: 800,
            color,
            textAlign: "center",
            opacity: anim.opacity,
            transform: `translateY(${anim.y}px)`,
            display: "flex",
            alignItems: "center",
            gap: 12,
          }}
        >
          {icon && <span style={{ fontSize: 48 }}>{icon}</span>}
          <span>{label}</span>
        </div>

        {/* Circle */}
        <div style={{ position: "relative", width: SIZE, height: SIZE }}>
          <svg width={SIZE} height={SIZE} style={{ transform: "rotate(-90deg)" }}>
            <circle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              fill="none"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth={STROKE}
            />
            <circle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              fill="none"
              stroke={color}
              strokeWidth={STROKE}
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={offset}
              style={{ filter: `drop-shadow(0 0 12px ${color}66)` }}
            />
          </svg>
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: SIZE,
              height: SIZE,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <span
              style={{
                fontFamily,
                fontSize: 64,
                fontWeight: 800,
                color: "#fff",
              }}
            >
              {count}{unit}
            </span>
          </div>
        </div>

        {/* Sub label */}
        {sub && (
          <div
            style={{
              fontFamily,
              fontSize: 38,
              fontWeight: 700,
              color: "#ffffff",
              textAlign: "center",
              opacity: anim.opacity,
            }}
          >
            {subHighlight && sub.includes(subHighlight)
              ? <>
                  {sub.split(subHighlight)[0]}
                  <span style={{ color }}>{subHighlight}</span>
                  {sub.split(subHighlight)[1]}
                </>
              : sub}
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        padding: "20px 80px",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: "100%",
          gap: 60,
        }}
      >
        {renderCircle(
          visualData.left.color,
          leftFill,
          leftCount,
          leftUnit,
          visualData.left.label,
          visualData.left.sub,
          visualData.left.subHighlight,
          leftLabel,
          visualData.left.icon,
          pulseLeft,
          shakeX,
          visualData.stampFrame ? { type: "x", scale: xScale, opacity: xOpacity } : undefined,
        )}

        {/* VS text */}
        <div
          style={{
            fontFamily,
            fontSize: 96,
            fontWeight: 800,
            color: "rgba(255,255,255,0.9)",
            transform: `scale(${vsScale})`,
            letterSpacing: "0.1em",
          }}
        >
          {visualData.vsText || "VS"}
        </div>

        {renderCircle(
          visualData.right.color,
          rightFill,
          rightCount,
          rightUnit,
          visualData.right.label,
          visualData.right.sub,
          visualData.right.subHighlight,
          rightLabel,
          visualData.right.icon,
          undefined,
          undefined,
          visualData.stampFrame ? { type: "check", scale: checkScale, opacity: checkOpacity } : undefined,
        )}
      </div>

      {visualData.bottomMessage && (
        <div
          style={{
            fontFamily,
            fontSize: 44,
            fontWeight: 700,
            color: "rgba(255,255,255,0.9)",
            textAlign: "center",
            marginTop: 50,
            opacity: bmOpacity,
            transform: `translateY(${bmY}px)`,
            textShadow: `0 0 30px ${accentColor}66`,
            letterSpacing: "0.02em",
          }}
        >
          {visualData.bottomMessage}
        </div>
      )}
    </div>
  );
};
