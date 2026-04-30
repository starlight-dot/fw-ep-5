import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

interface FloatingCalcProps {
  visualData: {
    hero: {
      title: string;
      items: Array<{ icon: string; label: string; result: string }>;
    };
    villain: {
      title: string;
      cards: string[];
      note: string;
    };
  };
  accentColor: string;
  startFrame?: number;
}

export const FloatingCalc: React.FC<FloatingCalcProps> = ({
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
    frame: frame - 140,
    fps,
    config: { damping: 12, stiffness: 80, mass: 1 },
  });

  const leftOp = interpolate(leftIn, [0, 1], [0, 1]);
  const leftX = interpolate(leftIn, [0, 1], [-40, 0]);
  const rightOp = interpolate(rightIn, [0, 1], [0, 1]);
  const rightX = interpolate(rightIn, [0, 1], [40, 0]);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "stretch",
        justifyContent: "center",
        gap: 30,
        padding: "20px 40px",
      }}
    >
      {/* Hero side */}
      <div
        style={{
          flex: 1,
          maxWidth: 560,
          display: "flex",
          flexDirection: "column",
          padding: "28px 28px 32px",
          borderRadius: 20,
          background: `linear-gradient(145deg, ${accentColor}1a, ${accentColor}0a)`,
          border: `2px solid ${accentColor}88`,
          opacity: leftOp,
          transform: `translateX(${leftX}px)`,
          boxShadow: `0 0 40px ${accentColor}33`,
        }}
      >
        <div
          style={{
            fontFamily,
            fontSize: 18,
            fontWeight: 800,
            color: accentColor,
            letterSpacing: "0.15em",
            textAlign: "center",
          }}
        >
          HERO
        </div>
        <div
          style={{
            fontFamily,
            fontSize: 34,
            fontWeight: 800,
            color: "#ffffff",
            textAlign: "center",
            marginTop: 6,
            marginBottom: 22,
            letterSpacing: "-0.02em",
          }}
        >
          {visualData.hero.title}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {visualData.hero.items.map((item, i) => {
            const delay = 30 + i * 30;
            const p = spring({
              frame: frame - delay,
              fps,
              config: { damping: 12, stiffness: 90, mass: 0.9 },
            });
            const op = interpolate(p, [0, 1], [0, 1]);
            const y = interpolate(p, [0, 1], [12, 0]);
            return (
              <div
                key={i}
                style={{
                  padding: "14px 18px",
                  background: "rgba(255,255,255,0.05)",
                  borderRadius: 12,
                  border: "1px solid rgba(255,255,255,0.1)",
                  opacity: op,
                  transform: `translateY(${y}px)`,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    fontFamily,
                    fontSize: 22,
                    fontWeight: 600,
                    color: "rgba(255,255,255,0.85)",
                  }}
                >
                  <span style={{ fontSize: 30, color: accentColor }}>{item.icon}</span>
                  {item.label}
                </div>
                <div
                  style={{
                    marginTop: 6,
                    fontFamily,
                    fontSize: 24,
                    fontWeight: 800,
                    color: accentColor,
                    paddingLeft: 40,
                    textShadow: `0 0 10px ${accentColor}55`,
                  }}
                >
                  → {item.result}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* VS */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily,
          fontSize: 48,
          fontWeight: 900,
          color: "rgba(255,255,255,0.3)",
          letterSpacing: "-0.05em",
        }}
      >
        VS
      </div>

      {/* Villain side */}
      <div
        style={{
          flex: 1,
          maxWidth: 560,
          display: "flex",
          flexDirection: "column",
          padding: "28px 28px 32px",
          borderRadius: 20,
          background: "rgba(239,68,68,0.08)",
          border: `2px solid rgba(239,68,68,0.5)`,
          opacity: rightOp,
          transform: `translateX(${rightX}px)`,
        }}
      >
        <div
          style={{
            fontFamily,
            fontSize: 18,
            fontWeight: 800,
            color: "#ef4444",
            letterSpacing: "0.15em",
            textAlign: "center",
          }}
        >
          VILLAIN
        </div>
        <div
          style={{
            fontFamily,
            fontSize: 34,
            fontWeight: 800,
            color: "#ffffff",
            textAlign: "center",
            marginTop: 6,
            marginBottom: 22,
            letterSpacing: "-0.02em",
          }}
        >
          {visualData.villain.title}
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: 14,
            marginBottom: 20,
          }}
        >
          {visualData.villain.cards.map((c, i) => {
            const delay = 150 + i * 14;
            const p = spring({
              frame: frame - delay,
              fps,
              config: { damping: 12, stiffness: 100, mass: 0.9 },
            });
            const scale = interpolate(p, [0, 1], [0.4, 1]);
            const op = interpolate(p, [0, 1], [0, 1]);
            return (
              <div
                key={i}
                style={{
                  padding: "14px 18px",
                  minWidth: 72,
                  textAlign: "center",
                  background: "linear-gradient(160deg, #fafafa, #e5e5e5)",
                  border: "2px solid #ffffff",
                  borderRadius: 10,
                  fontFamily,
                  fontSize: 36,
                  fontWeight: 900,
                  color: "#0f172a",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.4)",
                  transform: `scale(${scale})`,
                  opacity: op,
                }}
              >
                {c}
              </div>
            );
          })}
        </div>

        <div
          style={{
            fontFamily,
            fontSize: 22,
            fontWeight: 600,
            color: "rgba(255,255,255,0.8)",
            textAlign: "center",
            lineHeight: 1.4,
            padding: "0 10px",
            opacity: interpolate(rightIn, [0.5, 1], [0, 1]),
          }}
        >
          {visualData.villain.note}
        </div>
      </div>
    </div>
  );
};
