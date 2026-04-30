import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

interface DecisionFrameProps {
  visualData: {
    step1: string;
    step2: string;
    branches: Array<{
      condition: string;
      action: string;
      color: string;
    }>;
    footnote: string;
  };
  accentColor: string;
  startFrame?: number;
}

export const DecisionFrame: React.FC<DecisionFrameProps> = ({
  visualData,
  accentColor,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame() - startFrame;
  const { fps } = useVideoConfig();

  const s1 = spring({
    frame: frame - 10,
    fps,
    config: { damping: 12, stiffness: 90, mass: 1 },
  });
  const s2 = spring({
    frame: frame - 60,
    fps,
    config: { damping: 12, stiffness: 90, mass: 1 },
  });
  const branchL = spring({
    frame: frame - 130,
    fps,
    config: { damping: 12, stiffness: 90, mass: 1 },
  });
  const branchR = spring({
    frame: frame - 160,
    fps,
    config: { damping: 12, stiffness: 90, mass: 1 },
  });
  const foot = spring({
    frame: frame - 230,
    fps,
    config: { damping: 14, stiffness: 70, mass: 1 },
  });

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 18,
        padding: "20px 40px",
      }}
    >
      {/* Step 1 */}
      <Step
        num="1"
        label={visualData.step1}
        progress={s1}
        accentColor={accentColor}
      />

      <Arrow progress={s1} accentColor={accentColor} delay={0} />

      {/* Step 2 (decision point) */}
      <Step
        num="2"
        label={visualData.step2}
        progress={s2}
        accentColor={accentColor}
        isDecision
      />

      {/* Branches */}
      <div
        style={{
          display: "flex",
          gap: 28,
          alignItems: "stretch",
          width: "100%",
          maxWidth: 1000,
          marginTop: 8,
        }}
      >
        {visualData.branches.map((b, i) => {
          const progress = i === 0 ? branchL : branchR;
          const op = interpolate(progress, [0, 1], [0, 1]);
          const y = interpolate(progress, [0, 1], [20, 0]);
          const isGold = b.color === "gold";
          return (
            <div
              key={i}
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 10,
                padding: "22px 24px",
                background: isGold
                  ? `linear-gradient(135deg, ${accentColor}22, ${accentColor}08)`
                  : "rgba(255,255,255,0.05)",
                border: `2px solid ${isGold ? accentColor : "rgba(255,255,255,0.2)"}`,
                borderRadius: 16,
                boxShadow: isGold ? `0 0 30px ${accentColor}55` : "none",
                opacity: op,
                transform: `translateY(${y}px)`,
              }}
            >
              <div
                style={{
                  fontFamily,
                  fontSize: 20,
                  fontWeight: 700,
                  color: isGold ? accentColor : "rgba(255,255,255,0.6)",
                  letterSpacing: "0.15em",
                }}
              >
                승산이 {b.condition}
              </div>
              <div
                style={{
                  fontFamily,
                  fontSize: 32,
                  fontWeight: 900,
                  color: isGold ? "#ffffff" : "rgba(255,255,255,0.85)",
                  textAlign: "center",
                  letterSpacing: "-0.02em",
                  textShadow: isGold ? `0 0 18px ${accentColor}66` : "none",
                }}
              >
                {b.action}
              </div>
            </div>
          );
        })}
      </div>

      {/* Footnote */}
      <div
        style={{
          fontFamily,
          fontSize: 22,
          fontWeight: 500,
          color: "rgba(255,255,255,0.55)",
          textAlign: "center",
          marginTop: 12,
          opacity: interpolate(foot, [0, 1], [0, 1]),
          transform: `translateY(${interpolate(foot, [0, 1], [12, 0])}px)`,
          fontStyle: "italic",
        }}
      >
        * {visualData.footnote}
      </div>
    </div>
  );
};

const Step: React.FC<{
  num: string;
  label: string;
  progress: number;
  accentColor: string;
  isDecision?: boolean;
}> = ({ num, label, progress, accentColor, isDecision }) => {
  const op = interpolate(progress, [0, 1], [0, 1]);
  const y = interpolate(progress, [0, 1], [16, 0]);
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 20,
        padding: "16px 28px",
        background: isDecision
          ? `linear-gradient(135deg, ${accentColor}1a, ${accentColor}05)`
          : "rgba(255,255,255,0.05)",
        border: `2px solid ${isDecision ? accentColor : "rgba(255,255,255,0.15)"}`,
        borderRadius: 14,
        opacity: op,
        transform: `translateY(${y}px)`,
        boxShadow: isDecision ? `0 0 24px ${accentColor}33` : "none",
      }}
    >
      <div
        style={{
          width: 48,
          height: 48,
          borderRadius: "50%",
          background: accentColor,
          color: "#0f172a",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily,
          fontSize: 26,
          fontWeight: 900,
          flexShrink: 0,
        }}
      >
        {num}
      </div>
      <div
        style={{
          fontFamily,
          fontSize: isDecision ? 28 : 26,
          fontWeight: isDecision ? 800 : 700,
          color: "#ffffff",
          letterSpacing: "-0.02em",
        }}
      >
        {label}
      </div>
    </div>
  );
};

const Arrow: React.FC<{
  progress: number;
  accentColor: string;
  delay: number;
}> = ({ progress, accentColor }) => {
  const op = interpolate(progress, [0.7, 1], [0, 1]);
  return (
    <div
      style={{
        fontSize: 22,
        color: accentColor,
        opacity: op,
        filter: `drop-shadow(0 0 6px ${accentColor}66)`,
        lineHeight: 0.5,
      }}
    >
      ▼
    </div>
  );
};
