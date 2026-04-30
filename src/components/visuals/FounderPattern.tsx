import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

interface FounderPatternProps {
  visualData: {
    stages: string[];
  };
  accentColor: string;
  startFrame?: number;
}

export const FounderPattern: React.FC<FounderPatternProps> = ({
  visualData,
  accentColor,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame() - startFrame;
  const { fps } = useVideoConfig();

  const stages = visualData.stages;

  const W = 1000;
  const H = 420;
  const PAD_X = 60;
  const PAD_Y = 60;
  const usableW = W - PAD_X * 2;
  const usableH = H - PAD_Y * 2;

  const yForIndex = (i: number, total: number) => {
    const n = total - 1;
    if (i < n - 1) {
      return PAD_Y + (usableH * (i + 1)) / (n + 0.5);
    }
    if (i === n - 1) {
      return PAD_Y + usableH;
    }
    return PAD_Y;
  };

  const points = stages.map((_, i) => ({
    x: PAD_X + (usableW * i) / (stages.length - 1),
    y: yForIndex(i, stages.length),
  }));

  const pathD = points
    .map((p, i) =>
      i === 0
        ? `M ${p.x} ${p.y}`
        : `L ${p.x} ${p.y}`,
    )
    .join(" ");

  const drawProgress = spring({
    frame: frame - 20,
    fps,
    config: { damping: 25, stiffness: 50, mass: 1.8 },
  });
  const pathLen = 2400;
  const dashOffset = interpolate(drawProgress, [0, 1], [pathLen, 0]);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px 40px",
      }}
    >
      <div style={{ position: "relative", width: W, height: H + 140 }}>
        {/* Grid background */}
        <svg
          width={W}
          height={H}
          style={{ position: "absolute", top: 0, left: 0 }}
        >
          {[0, 1, 2, 3].map((i) => (
            <line
              key={i}
              x1={PAD_X}
              y1={PAD_Y + (usableH * i) / 3}
              x2={W - PAD_X}
              y2={PAD_Y + (usableH * i) / 3}
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="1"
              strokeDasharray="4 8"
            />
          ))}

          {/* Line */}
          <path
            d={pathD}
            fill="none"
            stroke={accentColor}
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={pathLen}
            strokeDashoffset={dashOffset}
            style={{ filter: `drop-shadow(0 0 12px ${accentColor}88)` }}
          />

          {/* Points */}
          {points.map((p, i) => {
            const delay = 20 + i * 18;
            const pointProgress = spring({
              frame: frame - delay,
              fps,
              config: { damping: 10, stiffness: 140, mass: 0.7 },
            });
            const scale = interpolate(pointProgress, [0, 1], [0, 1]);
            const isLast = i === stages.length - 1;
            const isBottom = i === stages.length - 2;
            const color = isLast ? accentColor : isBottom ? "#ef4444" : "rgba(255,255,255,0.7)";
            const r = isLast ? 18 : 12;
            return (
              <circle
                key={i}
                cx={p.x}
                cy={p.y}
                r={r * scale}
                fill={color}
                style={{ filter: `drop-shadow(0 0 12px ${color}99)` }}
              />
            );
          })}
        </svg>

        {/* Labels */}
        {stages.map((stage, i) => {
          const delay = 25 + i * 18;
          const p = spring({
            frame: frame - delay,
            fps,
            config: { damping: 12, stiffness: 110, mass: 0.9 },
          });
          const opacity = interpolate(p, [0, 1], [0, 1]);
          const translateY = interpolate(p, [0, 1], [12, 0]);
          const isLast = i === stages.length - 1;
          const isBottom = i === stages.length - 2;
          const color = isLast
            ? accentColor
            : isBottom
              ? "#ef4444"
              : "rgba(255,255,255,0.7)";

          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: points[i].x - 90,
                top: points[i].y + 24,
                width: 180,
                textAlign: "center",
                fontFamily,
                fontSize: isLast ? 40 : 30,
                fontWeight: isLast ? 900 : 700,
                color,
                opacity,
                transform: `translateY(${translateY}px)`,
                textShadow: isLast ? `0 0 20px ${color}88` : "none",
                letterSpacing: "-0.02em",
              }}
            >
              {stage}
            </div>
          );
        })}
      </div>
    </div>
  );
};
