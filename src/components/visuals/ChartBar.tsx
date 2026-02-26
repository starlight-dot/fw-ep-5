import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

interface ChartBarProps {
  visualData: {
    items: Array<{
      label: string;
      value: number;
      color: string;
    }>;
    unit?: string;
  };
  accentColor: string;
}

export const ChartBar: React.FC<ChartBarProps> = ({
  visualData,
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const maxValue = Math.max(...visualData.items.map((it) => it.value));
  const unit = visualData.unit || "";

  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
        gap: 40,
        width: "100%",
        height: "100%",
        padding: "40px 40px 80px 40px",
      }}
    >
      {visualData.items.map((item, i) => {
        const barDelay = 8 + i * 20;
        const barProgress = spring({
          frame: frame - barDelay,
          fps,
          config: { damping: 12, stiffness: 80, mass: 1 },
        });

        const targetHeight = (item.value / maxValue) * 400;
        const barHeight = targetHeight * barProgress;

        const countProgress = interpolate(
          frame,
          [barDelay, barDelay + fps * 1.5],
          [0, 1],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        );
        const displayValue = Math.round(item.value * countProgress);

        const labelProgress = spring({
          frame: frame - barDelay - 5,
          fps,
          config: { damping: 20, stiffness: 100, mass: 1 },
        });

        return (
          <div
            key={i}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 12,
            }}
          >
            <div
              style={{
                fontFamily,
                fontSize: 34,
                fontWeight: 700,
                color: item.color,
                opacity: interpolate(barProgress, [0, 0.5], [0, 1], {
                  extrapolateRight: "clamp",
                }),
              }}
            >
              {displayValue.toLocaleString()}
              {unit}
            </div>

            <div
              style={{
                width: 90,
                height: barHeight,
                borderRadius: "8px 8px 4px 4px",
                background: `linear-gradient(180deg, ${item.color}, ${item.color}88)`,
                boxShadow: `0 0 20px ${item.color}33`,
              }}
            />

            <div
              style={{
                fontFamily,
                fontSize: 26,
                fontWeight: 600,
                color: "rgba(255,255,255,0.8)",
                opacity: interpolate(labelProgress, [0, 1], [0, 1]),
                textAlign: "center",
              }}
            >
              {item.label}
            </div>
          </div>
        );
      })}
    </div>
  );
};
