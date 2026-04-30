import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

interface FoldEquityProps {
  visualData: {
    formula: string;
    explanation: string;
    activeLabel: string;
    passiveLabel: string;
    activeValue: number;
    passiveValue: number;
  };
  accentColor: string;
}

export const FoldEquity: React.FC<FoldEquityProps> = ({
  visualData,
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Formula animation
  const formulaProgress = spring({
    frame: frame - 10,
    fps,
    config: { damping: 10, stiffness: 60, mass: 1.3 },
  });
  const formulaScale = interpolate(formulaProgress, [0, 1], [0.7, 1]);
  const formulaOpacity = interpolate(formulaProgress, [0, 1], [0, 1]);

  // Bar animations
  const passiveBarProgress = spring({
    frame: frame - 40,
    fps,
    config: { damping: 20, stiffness: 50, mass: 1.5 },
  });
  const activeBarProgress = spring({
    frame: frame - 55,
    fps,
    config: { damping: 20, stiffness: 50, mass: 1.5 },
  });

  const passiveWidth = interpolate(passiveBarProgress, [0, 1], [0, visualData.passiveValue]);
  const activeWidth = interpolate(activeBarProgress, [0, 1], [0, visualData.activeValue]);

  const passiveCount = Math.round(
    interpolate(frame, [40, 80], [0, visualData.passiveValue], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );
  const activeCount = Math.round(
    interpolate(frame, [55, 95], [0, visualData.activeValue], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );

  // Fold Equity highlight zone
  const feHighlight = spring({
    frame: frame - 75,
    fps,
    config: { damping: 12, stiffness: 80, mass: 1 },
  });
  const feOpacity = interpolate(feHighlight, [0, 1], [0, 1]);

  // Explanation
  const explProgress = spring({
    frame: frame - 90,
    fps,
    config: { damping: 15, stiffness: 80, mass: 1 },
  });
  const explOpacity = interpolate(explProgress, [0, 1], [0, 1]);
  const explY = interpolate(explProgress, [0, 1], [20, 0]);

  const BAR_MAX_WIDTH = 800;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        padding: "0 80px",
        gap: 40,
      }}
    >
      {/* Formula */}
      <div
        style={{
          fontFamily,
          fontSize: 56,
          fontWeight: 800,
          color: "#ffffff",
          textAlign: "center",
          opacity: formulaOpacity,
          transform: `scale(${formulaScale})`,
          letterSpacing: "-0.01em",
        }}
      >
        기댓값 ={" "}
        <span style={{ color: "rgba(255,255,255,0.7)" }}>실제 승률</span>
        {" + "}
        <span style={{ color: accentColor, textShadow: `0 0 30px ${accentColor}66` }}>
          Fold Equity
        </span>
      </div>

      {/* Bars */}
      <div style={{ width: "100%", maxWidth: 900, display: "flex", flexDirection: "column", gap: 36 }}>
        {/* Passive bar */}
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              fontFamily,
              fontSize: 30,
              fontWeight: 700,
              color: "rgba(255,255,255,0.6)",
              width: 180,
              textAlign: "right",
            }}
          >
            {visualData.passiveLabel}
          </div>
          <div style={{ flex: 1, position: "relative" }}>
            <div
              style={{
                width: "100%",
                height: 50,
                borderRadius: 12,
                backgroundColor: "rgba(255,255,255,0.08)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${passiveWidth}%`,
                  height: "100%",
                  borderRadius: 12,
                  background: "linear-gradient(90deg, #6b7280, #9ca3af)",
                  boxShadow: "0 0 20px rgba(156,163,175,0.3)",
                }}
              />
            </div>
            <div
              style={{
                position: "absolute",
                right: 16,
                top: "50%",
                transform: "translateY(-50%)",
                fontFamily,
                fontSize: 34,
                fontWeight: 800,
                color: "#fff",
              }}
            >
              {passiveCount}%
            </div>
          </div>
        </div>

        {/* Active bar */}
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              fontFamily,
              fontSize: 30,
              fontWeight: 700,
              color: accentColor,
              width: 180,
              textAlign: "right",
            }}
          >
            {visualData.activeLabel}
          </div>
          <div style={{ flex: 1, position: "relative" }}>
            <div
              style={{
                width: "100%",
                height: 50,
                borderRadius: 12,
                backgroundColor: "rgba(255,255,255,0.08)",
                overflow: "hidden",
              }}
            >
              {/* Base equity portion */}
              <div
                style={{
                  width: `${activeWidth}%`,
                  height: "100%",
                  borderRadius: 12,
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    top: 0,
                    width: `${(visualData.passiveValue / visualData.activeValue) * 100}%`,
                    height: "100%",
                    background: "linear-gradient(90deg, #6b7280, #9ca3af)",
                  }}
                />
                {/* Fold equity portion */}
                <div
                  style={{
                    position: "absolute",
                    left: `${(visualData.passiveValue / visualData.activeValue) * 100}%`,
                    top: 0,
                    right: 0,
                    height: "100%",
                    background: `linear-gradient(90deg, ${accentColor}cc, ${accentColor})`,
                    opacity: feOpacity,
                    boxShadow: `0 0 20px ${accentColor}66`,
                  }}
                />
              </div>
            </div>
            <div
              style={{
                position: "absolute",
                right: 16,
                top: "50%",
                transform: "translateY(-50%)",
                fontFamily,
                fontSize: 34,
                fontWeight: 800,
                color: "#fff",
              }}
            >
              {activeCount}%
            </div>
          </div>
        </div>

        {/* Fold Equity bracket label */}
        {feOpacity > 0 && (
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              paddingLeft: 200,
              opacity: feOpacity,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
              }}
            >
              <svg width="30" height="40" viewBox="0 0 30 40">
                <path
                  d="M25 2 L5 2 L5 38 L25 38"
                  fill="none"
                  stroke={accentColor}
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>
              <div
                style={{
                  fontFamily,
                  fontSize: 28,
                  fontWeight: 700,
                  color: accentColor,
                }}
              >
                +{visualData.activeValue - visualData.passiveValue}% Fold Equity
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Explanation */}
      <div
        style={{
          fontFamily,
          fontSize: 36,
          fontWeight: 600,
          color: "rgba(255,255,255,0.7)",
          textAlign: "center",
          opacity: explOpacity,
          transform: `translateY(${explY}px)`,
          lineHeight: 1.6,
        }}
      >
        {visualData.explanation.split("\n").map((line, i) => (
          <div key={i}>{line}</div>
        ))}
      </div>
    </div>
  );
};
