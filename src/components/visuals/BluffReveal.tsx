import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

interface BluffRevealProps {
  visualData: {
    realEquity: number;
    bluffPower: number;
    condition: string;
    bluffCard: string;
    result: string;
  };
  accentColor: string;
}

export const BluffReveal: React.FC<BluffRevealProps> = ({
  visualData,
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Real equity card (face down initially)
  const cardFlip = spring({
    frame: frame - 20,
    fps,
    config: { damping: 15, stiffness: 60, mass: 1.5 },
  });

  // Bluff power gauge
  const gaugeProgress = spring({
    frame: frame - 40,
    fps,
    config: { damping: 20, stiffness: 40, mass: 2 },
  });
  const gaugeFill = interpolate(gaugeProgress, [0, 1], [0, visualData.bluffPower]);

  // Condition text
  const condProgress = spring({
    frame: frame - 70,
    fps,
    config: { damping: 15, stiffness: 80, mass: 1 },
  });
  const condOpacity = interpolate(condProgress, [0, 1], [0, 1]);
  const condY = interpolate(condProgress, [0, 1], [20, 0]);

  // Bluff card
  const bluffProgress = spring({
    frame: frame - 100,
    fps,
    config: { damping: 10, stiffness: 80, mass: 1.2 },
  });
  const bluffScale = interpolate(bluffProgress, [0, 1], [0.5, 1]);
  const bluffOpacity = interpolate(bluffProgress, [0, 1], [0, 1]);

  // Result
  const resultProgress = spring({
    frame: frame - 130,
    fps,
    config: { damping: 12, stiffness: 80, mass: 1 },
  });
  const resultOpacity = interpolate(resultProgress, [0, 1], [0, 1]);
  const resultY = interpolate(resultProgress, [0, 1], [20, 0]);

  // Arrow animation
  const arrowProgress = spring({
    frame: frame - 115,
    fps,
    config: { damping: 15, stiffness: 100, mass: 0.8 },
  });

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        padding: "0 60px",
        gap: 30,
      }}
    >
      {/* Top row: Real Equity vs Bluff Power */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 80,
          width: "100%",
        }}
      >
        {/* Real Equity Card */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 16,
          }}
        >
          <div
            style={{
              fontFamily,
              fontSize: 28,
              fontWeight: 700,
              color: "rgba(255,255,255,0.5)",
            }}
          >
            실제 Equity
          </div>
          <div
            style={{
              width: 200,
              height: 260,
              borderRadius: 16,
              border: "2px solid rgba(255,255,255,0.2)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              background: interpolate(cardFlip, [0, 0.5, 1], [0, 0, 1]).toString()
                ? `linear-gradient(135deg, #1a1a2e, #2d2d50)`
                : "linear-gradient(135deg, #ef444433, #1a1a2e)",
              transform: `perspective(800px) rotateY(${interpolate(cardFlip, [0, 1], [180, 0])}deg)`,
              backfaceVisibility: "hidden" as const,
              boxShadow: `0 8px 30px rgba(0,0,0,0.4)`,
            }}
          >
            <div
              style={{
                fontFamily,
                fontSize: 80,
                fontWeight: 900,
                color: "#ef4444",
                textShadow: "0 0 30px rgba(239,68,68,0.5)",
              }}
            >
              {visualData.realEquity}%
            </div>
            <div
              style={{
                fontFamily,
                fontSize: 24,
                fontWeight: 600,
                color: "rgba(255,255,255,0.4)",
                marginTop: 8,
              }}
            >
              거의 0
            </div>
          </div>
        </div>

        {/* VS */}
        <div
          style={{
            fontFamily,
            fontSize: 48,
            fontWeight: 800,
            color: "rgba(255,255,255,0.3)",
          }}
        >
          BUT
        </div>

        {/* Bluff Power Gauge */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 16,
          }}
        >
          <div
            style={{
              fontFamily,
              fontSize: 28,
              fontWeight: 700,
              color: accentColor,
            }}
          >
            블러프 파워
          </div>
          <div
            style={{
              width: 200,
              height: 260,
              borderRadius: 16,
              border: `2px solid ${accentColor}60`,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "flex-end",
              overflow: "hidden",
              position: "relative",
              background: `linear-gradient(135deg, ${accentColor}11, ${accentColor}05)`,
              boxShadow: `0 8px 30px ${accentColor}22`,
            }}
          >
            {/* Fill */}
            <div
              style={{
                position: "absolute",
                bottom: 0,
                left: 0,
                right: 0,
                height: `${gaugeFill}%`,
                background: `linear-gradient(180deg, ${accentColor}cc, ${accentColor}44)`,
                borderRadius: "0 0 14px 14px",
              }}
            />
            <div
              style={{
                position: "relative",
                zIndex: 1,
                fontFamily,
                fontSize: 80,
                fontWeight: 900,
                color: "#fff",
                textShadow: `0 0 30px ${accentColor}88`,
                marginBottom: 40,
              }}
            >
              {Math.round(gaugeFill)}%
            </div>
          </div>
        </div>
      </div>

      {/* Condition */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          opacity: condOpacity,
          transform: `translateY(${condY}px)`,
        }}
      >
        <div
          style={{
            fontFamily,
            fontSize: 28,
            fontWeight: 600,
            color: "rgba(255,255,255,0.5)",
          }}
        >
          성공 조건:
        </div>
        <div
          style={{
            fontFamily,
            fontSize: 32,
            fontWeight: 700,
            color: accentColor,
            padding: "10px 24px",
            borderRadius: 12,
            backgroundColor: `${accentColor}15`,
            border: `1px solid ${accentColor}40`,
          }}
        >
          {visualData.condition}
        </div>
      </div>

      {/* Bluff card → Result flow */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 30,
          marginTop: 10,
        }}
      >
        <div
          style={{
            fontFamily,
            fontSize: 36,
            fontWeight: 800,
            color: "#fff",
            padding: "16px 32px",
            borderRadius: 16,
            background: `linear-gradient(135deg, ${accentColor}33, ${accentColor}11)`,
            border: `2px solid ${accentColor}66`,
            transform: `scale(${bluffScale})`,
            opacity: bluffOpacity,
            boxShadow: `0 0 30px ${accentColor}33`,
          }}
        >
          🎭 {visualData.bluffCard}
        </div>

        <svg
          width="50"
          height="30"
          viewBox="0 0 50 30"
          style={{ opacity: interpolate(arrowProgress, [0, 1], [0, 0.7]) }}
        >
          <path
            d="M2 15h40M36 6l10 9-10 9"
            stroke={accentColor}
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        <div
          style={{
            fontFamily,
            fontSize: 36,
            fontWeight: 800,
            color: "#ef4444",
            padding: "16px 32px",
            borderRadius: 16,
            background: "rgba(239,68,68,0.1)",
            border: "2px solid rgba(239,68,68,0.4)",
            opacity: resultOpacity,
            transform: `translateY(${resultY}px)`,
            boxShadow: "0 0 30px rgba(239,68,68,0.2)",
          }}
        >
          💥 {visualData.result}
        </div>
      </div>
    </div>
  );
};
