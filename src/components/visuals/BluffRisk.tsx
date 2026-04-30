import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

interface BluffRiskProps {
  visualData: {
    questionText: string;
    bubbleText: string;
    bubbleColor: string;
    collapseText: string;
    warningTitle: string;
    warningMessage: string;
  };
  accentColor: string;
}

export const BluffRisk: React.FC<BluffRiskProps> = ({
  visualData,
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Step 1: Question + bubble
  const step1Progress = spring({
    frame: frame - 10,
    fps,
    config: { damping: 15, stiffness: 50, mass: 1.2 },
  });

  const bubbleProgress = spring({
    frame: frame - 40,
    fps,
    config: { damping: 12, stiffness: 60, mass: 1 },
  });

  // Arrow
  const arrowProgress = spring({
    frame: frame - Math.round(fps * 3.5),
    fps,
    config: { damping: 15, stiffness: 80, mass: 0.8 },
  });

  // Step 2: Collapse text
  const step2Progress = spring({
    frame: frame - Math.round(fps * 4.5),
    fps,
    config: { damping: 12, stiffness: 50, mass: 1.3 },
  });

  // Bottom warning card
  const warningProgress = spring({
    frame: frame - Math.round(fps * 8),
    fps,
    config: { damping: 14, stiffness: 50, mass: 1.2 },
  });

  const questionColor = "#f59e0b";

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "flex-start",
        width: "100%",
        height: "100%",
        padding: "20px 80px 0",
        gap: 20,
      }}
    >
      {/* Step 1: Question in quotes + Bubble */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 18,
          opacity: interpolate(step1Progress, [0, 1], [0, 1]),
          transform: `translateY(${interpolate(step1Progress, [0, 1], [30, 0])}px)`,
        }}
      >
        {/* Question in quotes */}
        <div
          style={{
            position: "relative",
            padding: "0 80px",
          }}
        >
          <span
            style={{
              position: "absolute",
              top: -35,
              left: 0,
              fontSize: 130,
              fontWeight: 800,
              color: `${questionColor}55`,
              lineHeight: 1,
              fontFamily: "Georgia, serif",
            }}
          >
            {"\u201C"}
          </span>
          <div
            style={{
              fontFamily,
              fontSize: 48,
              fontWeight: 700,
              color: questionColor,
              textAlign: "center",
              textShadow: `0 0 20px ${questionColor}33`,
            }}
          >
            {visualData.questionText}
          </div>
          <span
            style={{
              position: "absolute",
              bottom: -55,
              right: 0,
              fontSize: 130,
              fontWeight: 800,
              color: `${questionColor}55`,
              lineHeight: 1,
              fontFamily: "Georgia, serif",
            }}
          >
            {"\u201D"}
          </span>
        </div>

        {/* Chat bubble - centered */}
        <div
          style={{
            opacity: interpolate(bubbleProgress, [0, 1], [0, 1]),
            transform: `scale(${interpolate(bubbleProgress, [0, 1], [0.8, 1])})`,
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "center",
            gap: 12,
            marginTop: 10,
          }}
        >
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: "50%",
              background: "linear-gradient(135deg, #3b82f688, #3b82f644)",
              border: "2px solid #3b82f666",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily,
              fontSize: 20,
              fontWeight: 800,
              color: "#fff",
              flexShrink: 0,
            }}
          >
            남
          </div>
          <div
            style={{
              padding: "16px 28px",
              borderRadius: "4px 20px 20px 20px",
              backgroundColor: "rgba(59,130,246,0.18)",
              border: "1.5px solid rgba(59,130,246,0.4)",
            }}
          >
            <div
              style={{
                fontFamily,
                fontSize: 28,
                fontWeight: 600,
                color: "rgba(255,255,255,0.9)",
                lineHeight: 1.5,
              }}
            >
              {visualData.bubbleText}
            </div>
          </div>
        </div>
      </div>

      {/* Arrow down */}
      <svg
        width="40"
        height="60"
        viewBox="0 0 40 60"
        style={{
          opacity: interpolate(arrowProgress, [0, 1], [0, 1]),
          transform: `scaleY(${interpolate(arrowProgress, [0, 1], [0.3, 1])})`,
          transformOrigin: "top center",
        }}
      >
        <line
          x1="20" y1="0" x2="20" y2="45"
          stroke="#ef4444" strokeWidth="3" strokeLinecap="round"
        />
        <polygon
          points="10,42 30,42 20,58"
          fill="#ef4444"
        />
      </svg>

      {/* Step 2: 7-2 cards + collapse text - centered */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 14,
          opacity: interpolate(step2Progress, [0, 1], [0, 1]),
          transform: `translateY(${interpolate(step2Progress, [0, 1], [20, 0])}px)`,
        }}
      >
        {/* 7-2 trump cards */}
        <div style={{ display: "flex", gap: 10 }}>
          <div
            style={{
              width: 60,
              height: 84,
              borderRadius: 8,
              background: "linear-gradient(135deg, #fff 0%, #e5e5e5 100%)",
              border: "2px solid rgba(255,255,255,0.3)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 4px 15px rgba(0,0,0,0.4)",
              transform: "rotate(-8deg)",
            }}
          >
            <div style={{ fontFamily, fontSize: 28, fontWeight: 900, color: "#ef4444", lineHeight: 1 }}>7</div>
            <div style={{ fontSize: 20, lineHeight: 1 }}>♥️</div>
          </div>
          <div
            style={{
              width: 60,
              height: 84,
              borderRadius: 8,
              background: "linear-gradient(135deg, #fff 0%, #e5e5e5 100%)",
              border: "2px solid rgba(255,255,255,0.3)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 4px 15px rgba(0,0,0,0.4)",
              transform: "rotate(8deg)",
            }}
          >
            <div style={{ fontFamily, fontSize: 28, fontWeight: 900, color: "#1a1a2e", lineHeight: 1 }}>2</div>
            <div style={{ fontSize: 20, lineHeight: 1 }}>♠️</div>
          </div>
        </div>

        <div
          style={{
            fontFamily,
            fontSize: 30,
            fontWeight: 700,
            color: "rgba(255,255,255,0.9)",
            lineHeight: 1.5,
            textAlign: "center",
            textShadow: "0 0 20px rgba(239,68,68,0.3)",
          }}
        >
          {visualData.collapseText.split("\n").map((line, i) => (
            <div key={i}>{line}</div>
          ))}
        </div>
      </div>

      {/* Bottom warning card */}
      <div
        style={{
          marginTop: 30,
          padding: "24px 48px",
          borderRadius: 18,
          border: "2px solid rgba(239,68,68,0.5)",
          background: "rgba(239,68,68,0.08)",
          boxShadow: "0 0 40px rgba(239,68,68,0.15)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 12,
          maxWidth: 900,
          opacity: interpolate(warningProgress, [0, 1], [0, 1]),
          transform: `scale(${interpolate(warningProgress, [0, 1], [0.85, 1])})`,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
          }}
        >
          <div style={{ fontSize: 36, lineHeight: 1 }}>💀</div>
          <div
            style={{
              fontFamily,
              fontSize: 28,
              fontWeight: 800,
              color: "#ef4444",
              textShadow: "0 0 20px rgba(239,68,68,0.4)",
            }}
          >
            {visualData.warningTitle}
          </div>
        </div>
        <div
          style={{
            fontFamily,
            fontSize: 26,
            fontWeight: 600,
            color: "rgba(255,255,255,0.85)",
            textAlign: "center",
            lineHeight: 1.5,
          }}
        >
          {visualData.warningMessage}
        </div>
      </div>
    </div>
  );
};
