import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

interface MarketFlopProps {
  visualData: {
    thought: string;
    flop: Array<{ rank: string; suit: string; label: string }>;
    realize: string;
  };
  accentColor: string;
  startFrame?: number;
}

const suitColor = (suit: string) =>
  suit === "♥" || suit === "♦" ? "#ef4444" : "#1a1a1a";

export const MarketFlop: React.FC<MarketFlopProps> = ({
  visualData,
  accentColor,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame() - startFrame;
  const { fps } = useVideoConfig();

  const thoughtP = spring({
    frame: frame - 10,
    fps,
    config: { damping: 14, stiffness: 80, mass: 1 },
  });
  const thoughtOp = interpolate(thoughtP, [0, 1], [0, 1]);
  const thoughtY = interpolate(thoughtP, [0, 1], [16, 0]);

  const thoughtFade = interpolate(frame, [80, 100], [1, 0.3], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const flopDelays = [95, 115, 135];

  const realizeP = spring({
    frame: frame - 220,
    fps,
    config: { damping: 12, stiffness: 70, mass: 1.2 },
  });
  const realizeOp = interpolate(realizeP, [0, 1], [0, 1]);
  const realizeScale = interpolate(realizeP, [0, 1], [0.9, 1]);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 30,
        padding: "20px 40px",
      }}
    >
      {/* Thought bubble */}
      <div
        style={{
          position: "relative",
          padding: "20px 40px",
          background: "rgba(255,255,255,0.08)",
          border: "2px solid rgba(255,255,255,0.2)",
          borderRadius: 999,
          fontFamily,
          fontSize: 32,
          fontWeight: 600,
          color: "rgba(255,255,255,0.85)",
          opacity: thoughtOp * thoughtFade,
          transform: `translateY(${thoughtY}px)`,
          letterSpacing: "-0.01em",
        }}
      >
        💭 &ldquo;{visualData.thought}&rdquo;
      </div>

      {/* Flop cards */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 14,
          padding: "26px 40px",
          borderRadius: 20,
          background: "rgba(16, 49, 32, 0.4)",
          border: "2px solid rgba(16, 185, 129, 0.3)",
        }}
      >
        <div
          style={{
            fontFamily,
            fontSize: 16,
            fontWeight: 700,
            color: "rgba(255,255,255,0.5)",
            letterSpacing: "0.3em",
          }}
        >
          시장이라는 FLOP
        </div>
        <div style={{ display: "flex", gap: 18 }}>
          {visualData.flop.map((c, i) => {
            const p = spring({
              frame: frame - flopDelays[i],
              fps,
              config: { damping: 14, stiffness: 65, mass: 1.3 },
            });
            const rotateY = interpolate(p, [0, 1], [180, 0]);
            const drop = interpolate(p, [0, 1], [-80, 0]);
            return (
              <div
                key={i}
                style={{
                  width: 140,
                  height: 196,
                  perspective: 1000,
                  transform: `translateY(${drop}px)`,
                }}
              >
                <div
                  style={{
                    width: "100%",
                    height: "100%",
                    position: "relative",
                    transformStyle: "preserve-3d",
                    transform: `rotateY(${rotateY}deg)`,
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      background: "linear-gradient(160deg, #fafafa, #e5e5e5)",
                      border: "3px solid #ffffff",
                      borderRadius: 14,
                      backfaceVisibility: "hidden",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      padding: 10,
                      boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
                    }}
                  >
                    <div
                      style={{
                        fontFamily,
                        fontSize: 64,
                        fontWeight: 900,
                        color: suitColor(c.suit),
                        lineHeight: 1,
                      }}
                    >
                      {c.rank}
                    </div>
                    <div
                      style={{
                        fontSize: 58,
                        color: suitColor(c.suit),
                        lineHeight: 1,
                        marginTop: 4,
                      }}
                    >
                      {c.suit}
                    </div>
                    <div
                      style={{
                        marginTop: 8,
                        fontFamily,
                        fontSize: 18,
                        fontWeight: 700,
                        color: "#555",
                        letterSpacing: "-0.01em",
                      }}
                    >
                      {c.label}
                    </div>
                  </div>
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      background: "linear-gradient(135deg, #1e3a5f, #0f172a)",
                      border: "3px solid #e8b84a",
                      borderRadius: 14,
                      backfaceVisibility: "hidden",
                      transform: "rotateY(180deg)",
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Realize */}
      <div
        style={{
          fontFamily,
          fontSize: 36,
          fontWeight: 800,
          color: "#ef4444",
          textAlign: "center",
          lineHeight: 1.4,
          whiteSpace: "pre-line",
          opacity: realizeOp,
          transform: `scale(${realizeScale})`,
          padding: "18px 36px",
          border: "2px solid rgba(239,68,68,0.5)",
          borderRadius: 16,
          background: "rgba(239,68,68,0.08)",
          textShadow: `0 0 20px rgba(239,68,68,0.5)`,
          letterSpacing: "-0.02em",
          maxWidth: 900,
        }}
      >
        💥 {visualData.realize}
      </div>
    </div>
  );
};
