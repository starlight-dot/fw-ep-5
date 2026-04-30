import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

interface BusinessParallelProps {
  visualData: {
    left: {
      title: string;
      icon: string;
      items: string[];
    };
    right: {
      title: string;
      icon: string;
      items: string[];
    };
  };
  accentColor: string;
  startFrame?: number;
}

export const BusinessParallel: React.FC<BusinessParallelProps> = ({
  visualData,
  accentColor,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame() - startFrame;
  const { fps } = useVideoConfig();

  const leftIn = spring({
    frame: frame - 10,
    fps,
    config: { damping: 12, stiffness: 80, mass: 1 },
  });
  const rightIn = spring({
    frame: frame - 35,
    fps,
    config: { damping: 12, stiffness: 80, mass: 1 },
  });
  const equalsIn = spring({
    frame: frame - 60,
    fps,
    config: { damping: 10, stiffness: 130, mass: 0.9 },
  });

  const leftOp = interpolate(leftIn, [0, 1], [0, 1]);
  const leftX = interpolate(leftIn, [0, 1], [-40, 0]);
  const rightOp = interpolate(rightIn, [0, 1], [0, 1]);
  const rightX = interpolate(rightIn, [0, 1], [40, 0]);
  const equalsScale = interpolate(equalsIn, [0, 1], [0, 1]);

  const renderSide = (
    data: { title: string; icon: string; items: string[] },
    op: number,
    x: number,
    baseDelay: number,
  ) => (
    <div
      style={{
        flex: 1,
        maxWidth: 520,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 18,
        padding: "32px 28px",
        borderRadius: 20,
        background: "rgba(255,255,255,0.04)",
        border: `2px solid ${accentColor}55`,
        opacity: op,
        transform: `translateX(${x}px)`,
      }}
    >
      <div
        style={{
          fontSize: 84,
          filter: `drop-shadow(0 0 20px ${accentColor}66)`,
        }}
      >
        {data.icon}
      </div>
      <div
        style={{
          fontFamily,
          fontSize: 34,
          fontWeight: 800,
          color: "#ffffff",
          letterSpacing: "-0.02em",
        }}
      >
        {data.title}
      </div>
      <div
        style={{
          width: 80,
          height: 3,
          background: `linear-gradient(90deg, transparent, ${accentColor}, transparent)`,
          borderRadius: 2,
        }}
      />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 10,
          marginTop: 6,
        }}
      >
        {data.items.map((item, i) => {
          const delay = baseDelay + i * 16;
          const p = spring({
            frame: frame - delay,
            fps,
            config: { damping: 12, stiffness: 100, mass: 0.9 },
          });
          const op2 = interpolate(p, [0, 1], [0, 1]);
          const y = interpolate(p, [0, 1], [12, 0]);
          return (
            <div
              key={i}
              style={{
                fontFamily,
                fontSize: 26,
                fontWeight: 600,
                color: "rgba(255,255,255,0.85)",
                textAlign: "center",
                padding: "10px 20px",
                background: "rgba(255,255,255,0.05)",
                borderRadius: 10,
                opacity: op2,
                transform: `translateY(${y}px)`,
              }}
            >
              {item}
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 30,
        padding: "20px 40px",
      }}
    >
      {renderSide(visualData.left, leftOp, leftX, 30)}

      <div
        style={{
          fontFamily,
          fontSize: 100,
          fontWeight: 900,
          color: accentColor,
          transform: `scale(${equalsScale})`,
          textShadow: `0 0 30px ${accentColor}99`,
          lineHeight: 1,
        }}
      >
        =
      </div>

      {renderSide(visualData.right, rightOp, rightX, 55)}
    </div>
  );
};
