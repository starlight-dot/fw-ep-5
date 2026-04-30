import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

interface SurvivalListProps {
  visualData: {
    items: Array<{ icon: string; label: string }>;
    conclusion: string;
  };
  accentColor: string;
  startFrame?: number;
}

export const SurvivalList: React.FC<SurvivalListProps> = ({
  visualData,
  accentColor,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame() - startFrame;
  const { fps } = useVideoConfig();

  const CONCLUSION_DELAY = 20 + visualData.items.length * 28 + 20;

  const conclusionP = spring({
    frame: frame - CONCLUSION_DELAY,
    fps,
    config: { damping: 14, stiffness: 70, mass: 1.1 },
  });
  const conclusionOp = interpolate(conclusionP, [0, 1], [0, 1]);
  const conclusionScale = interpolate(conclusionP, [0, 1], [0.92, 1]);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 36,
        padding: "20px 40px",
      }}
    >
      {/* Items */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 18,
          width: "100%",
          maxWidth: 900,
        }}
      >
        {visualData.items.map((item, i) => {
          const delay = 10 + i * 28;
          const p = spring({
            frame: frame - delay,
            fps,
            config: { damping: 12, stiffness: 90, mass: 0.9 },
          });
          const opacity = interpolate(p, [0, 1], [0, 1]);
          const translateX = interpolate(p, [0, 1], [-40, 0]);

          return (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 28,
                padding: "22px 32px",
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 16,
                opacity,
                transform: `translateX(${translateX}px)`,
              }}
            >
              <div
                style={{
                  fontSize: 52,
                  width: 70,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  filter: `drop-shadow(0 0 10px ${accentColor}44)`,
                }}
              >
                {item.icon}
              </div>
              <div
                style={{
                  fontFamily,
                  fontSize: 36,
                  fontWeight: 600,
                  color: "rgba(255,255,255,0.92)",
                  letterSpacing: "-0.01em",
                }}
              >
                {item.label}
              </div>
            </div>
          );
        })}
      </div>

      {/* Conclusion */}
      <div
        style={{
          marginTop: 20,
          padding: "28px 40px",
          borderRadius: 20,
          background: `linear-gradient(135deg, ${accentColor}22, ${accentColor}0a)`,
          border: `2px solid ${accentColor}`,
          boxShadow: `0 0 40px ${accentColor}44`,
          opacity: conclusionOp,
          transform: `scale(${conclusionScale})`,
          maxWidth: 900,
        }}
      >
        <div
          style={{
            fontFamily,
            fontSize: 20,
            fontWeight: 700,
            color: accentColor,
            letterSpacing: "0.15em",
            textAlign: "center",
            marginBottom: 10,
          }}
        >
          단 하나의 목표
        </div>
        <div
          style={{
            fontFamily,
            fontSize: 38,
            fontWeight: 800,
            color: "#ffffff",
            textAlign: "center",
            lineHeight: 1.4,
            whiteSpace: "pre-line",
            letterSpacing: "-0.02em",
            textShadow: `0 0 20px ${accentColor}66`,
          }}
        >
          {visualData.conclusion}
        </div>
      </div>
    </div>
  );
};
