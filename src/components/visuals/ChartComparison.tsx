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
    left: { label: string; sub?: string; subHighlight?: string; value: number; displayValue?: number; unit?: string; color: string };
    right: { label: string; sub?: string; subHighlight?: string; value: number; displayValue?: number; unit?: string; color: string };
    vsText?: string;
    unit?: string;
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

  const renderCircle = (
    color: string,
    fill: number,
    count: number,
    unit: string,
    label: string,
    sub: string | undefined,
    subHighlight: string | undefined,
    anim: { opacity: number; y: number },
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
        }}
      >
        {/* Label (A, B) */}
        <div
          style={{
            fontFamily,
            fontSize: 72,
            fontWeight: 800,
            color,
            textAlign: "center",
            opacity: anim.opacity,
            transform: `translateY(${anim.y}px)`,
          }}
        >
          {label}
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
              fontSize: 52,
              fontWeight: 700,
              color: "rgba(255,255,255,0.8)",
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
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        gap: 60,
        padding: "20px 80px",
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
      )}
    </div>
  );
};
