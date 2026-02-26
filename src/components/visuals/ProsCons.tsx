import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

interface ProsConsProps {
  visualData: {
    pros: {
      label: string;
      items: string[];
      color?: string;
    };
    cons: {
      label: string;
      items: string[];
      color?: string;
    };
  };
  accentColor: string;
}

export const ProsCons: React.FC<ProsConsProps> = ({
  visualData,
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const prosColor = visualData.pros.color ?? "#34d399";
  const consColor = visualData.cons.color ?? "#ef4444";

  const leftSlide = spring({
    frame,
    fps,
    config: { damping: 15, stiffness: 80, mass: 1 },
  });
  const rightSlide = spring({
    frame: frame - 8,
    fps,
    config: { damping: 15, stiffness: 80, mass: 1 },
  });

  const leftX = interpolate(leftSlide, [0, 1], [-200, 0]);
  const leftOpacity = interpolate(leftSlide, [0, 1], [0, 1]);
  const rightX = interpolate(rightSlide, [0, 1], [200, 0]);
  const rightOpacity = interpolate(rightSlide, [0, 1], [0, 1]);

  const renderPanel = (
    data: { label: string; items: string[] },
    color: string,
    baseDelay: number
  ) => (
    <div
      style={{
        flex: 1,
        backgroundColor: `${color}08`,
        border: `1px solid ${color}30`,
        borderRadius: 16,
        padding: "30px 30px",
        display: "flex",
        flexDirection: "column",
        gap: 16,
      }}
    >
      <div
        style={{
          fontFamily,
          fontSize: 38,
          fontWeight: 700,
          color,
          textAlign: "center",
          marginBottom: 10,
        }}
      >
        {data.label}
      </div>

      {data.items.map((item, i) => {
        const itemDelay = baseDelay + i * 8;
        const itemProgress = spring({
          frame: frame - itemDelay,
          fps,
          config: { damping: 18, stiffness: 100, mass: 1 },
        });
        const itemY = interpolate(itemProgress, [0, 1], [20, 0]);
        const itemOpacity = interpolate(itemProgress, [0, 1], [0, 1]);

        return (
          <div
            key={i}
            style={{
              fontFamily,
              fontSize: 28,
              fontWeight: 500,
              color: "rgba(255,255,255,0.85)",
              backgroundColor: `${color}10`,
              border: `1px solid ${color}20`,
              borderRadius: 10,
              padding: "14px 20px",
              textAlign: "center",
              transform: `translateY(${itemY}px)`,
              opacity: itemOpacity,
            }}
          >
            {item}
          </div>
        );
      })}
    </div>
  );

  return (
    <div
      style={{
        display: "flex",
        gap: 30,
        width: "100%",
        height: "100%",
        alignItems: "center",
        padding: "20px 200px",
      }}
    >
      <div
        style={{
          flex: 1,
          transform: `translateX(${leftX}px)`,
          opacity: leftOpacity,
        }}
      >
        {renderPanel(visualData.pros, prosColor, 15)}
      </div>

      <div
        style={{
          fontFamily,
          fontSize: 52,
          fontWeight: 800,
          color: "rgba(255,255,255,0.4)",
        }}
      >
        VS
      </div>

      <div
        style={{
          flex: 1,
          transform: `translateX(${rightX}px)`,
          opacity: rightOpacity,
        }}
      >
        {renderPanel(visualData.cons, consColor, 20)}
      </div>
    </div>
  );
};
