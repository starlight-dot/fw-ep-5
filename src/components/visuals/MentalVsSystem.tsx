import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

interface MentalVsSystemProps {
  visualData: {
    left?: {
      icon?: string;
      label?: string;
      sub?: string;
      color?: string;
    };
    right?: {
      icon?: string;
      label?: string;
      sub?: string;
      color?: string;
    };
    vsText?: string;
    bottomText?: string;
    bottomTextStartFrame?: number;
    visualStartFrame?: number;
  };
  accentColor: string;
}

export const MentalVsSystem: React.FC<MentalVsSystemProps> = ({
  visualData,
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const leftColor = visualData.left?.color ?? "#f97316";
  const rightColor = visualData.right?.color ?? "#22d3ee";
  const leftIcon = visualData.left?.icon ?? "🧠";
  const rightIcon = visualData.right?.icon ?? "⚙️";
  const leftLabel = visualData.left?.label ?? "강한 멘탈";
  const rightLabel = visualData.right?.label ?? "검증된 시스템";
  const leftSub = visualData.left?.sub ?? "상황마다 흔들린다";
  const rightSub = visualData.right?.sub ?? "감정과 무관하게 작동한다";
  const bottomText = visualData.bottomText ?? "감정이 흔들려도, 시스템은 멈추지 않는다.";
  const bottomTextStart = visualData.bottomTextStartFrame ?? Math.round(fps * 10);
  const vStart = visualData.visualStartFrame ?? 0;

  // Left side appear
  const leftAppear = spring({
    frame: frame - (vStart + 10),
    fps,
    config: { damping: 12, stiffness: 80, mass: 1 },
  });
  const leftScale = interpolate(leftAppear, [0, 1], [0.5, 1]);
  const leftOpacity = interpolate(leftAppear, [0, 1], [0, 1]);

  // Right side appear
  const rightAppear = spring({
    frame: frame - (vStart + 25),
    fps,
    config: { damping: 12, stiffness: 80, mass: 1 },
  });
  const rightScale = interpolate(rightAppear, [0, 1], [0.5, 1]);
  const rightOpacity = interpolate(rightAppear, [0, 1], [0, 1]);

  // VS appear
  const vsAppear = spring({
    frame: frame - (vStart + 18),
    fps,
    config: { damping: 8, stiffness: 100, mass: 1.2 },
  });
  const vsScale = interpolate(vsAppear, [0, 1], [0, 1]);

  // Left side shake/crack effect (continuous after appear)
  const activeFrame = frame - vStart;
  const shakeX = activeFrame > 10 ? Math.sin(frame * 0.6) * 4 : 0;
  const shakeY = activeFrame > 10 ? Math.cos(frame * 0.8) * 2 : 0;
  const shakeRotate = activeFrame > 10 ? Math.sin(frame * 0.5) * 1.5 : 0;

  // Crack lines grow over time
  const crackProgress = interpolate(frame, [vStart + 40, vStart + 120], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Right side glow pulse (stable, confident)
  const glowPulse = activeFrame > 25 ? 1 + Math.sin(frame * 0.08) * 0.15 : 1;

  // Bottom text
  const btProgress = spring({
    frame: frame - bottomTextStart,
    fps,
    config: { damping: 15, stiffness: 80, mass: 1 },
  });
  const btOpacity = interpolate(btProgress, [0, 1], [0, 1]);
  const btY = interpolate(btProgress, [0, 1], [20, 0]);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        padding: "20px 60px",
        marginTop: 80,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: "100%",
          gap: 40,
        }}
      >
        {/* Left - Mental */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 20,
            flex: 1,
            opacity: leftOpacity,
            transform: `scale(${leftScale}) translate(${shakeX}px, ${shakeY}px) rotate(${shakeRotate}deg)`,
          }}
        >
          {/* Icon container with crack effect */}
          <div
            style={{
              position: "relative",
              width: 280,
              height: 280,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {/* Background circle */}
            <div
              style={{
                position: "absolute",
                width: 280,
                height: 280,
                borderRadius: "50%",
                background: `radial-gradient(circle, ${leftColor}22, ${leftColor}08)`,
                border: `3px solid ${leftColor}44`,
              }}
            />
            {/* Crack lines */}
            <svg
              width={280}
              height={280}
              style={{
                position: "absolute",
                top: 0,
                left: 0,
              }}
            >
              <line
                x1={140}
                y1={80}
                x2={140 + 56 * crackProgress}
                y2={80 + 70 * crackProgress}
                stroke={leftColor}
                strokeWidth={3}
                opacity={crackProgress * 0.7}
              />
              <line
                x1={140}
                y1={80}
                x2={140 - 42 * crackProgress}
                y2={80 + 63 * crackProgress}
                stroke={leftColor}
                strokeWidth={2.5}
                opacity={crackProgress * 0.6}
              />
              <line
                x1={140 + 56 * crackProgress}
                y1={80 + 70 * crackProgress}
                x2={140 + 77 * crackProgress}
                y2={80 + 112 * crackProgress}
                stroke={leftColor}
                strokeWidth={2}
                opacity={crackProgress * 0.5}
              />
              <line
                x1={140 - 42 * crackProgress}
                y1={80 + 63 * crackProgress}
                x2={140 - 70 * crackProgress}
                y2={80 + 105 * crackProgress}
                stroke={leftColor}
                strokeWidth={2}
                opacity={crackProgress * 0.5}
              />
              {/* Extra branch cracks */}
              <line
                x1={140 + 28 * crackProgress}
                y1={80 + 42 * crackProgress}
                x2={140 + 63 * crackProgress}
                y2={80 + 35 * crackProgress}
                stroke={leftColor}
                strokeWidth={2}
                opacity={crackProgress * 0.4}
              />
              <line
                x1={140 - 21 * crackProgress}
                y1={80 + 35 * crackProgress}
                x2={140 - 56 * crackProgress}
                y2={80 + 21 * crackProgress}
                stroke={leftColor}
                strokeWidth={2}
                opacity={crackProgress * 0.4}
              />
            </svg>
            {/* Icon */}
            <span style={{ fontSize: 110, zIndex: 1 }}>{leftIcon}</span>
          </div>

          {/* Label */}
          <div
            style={{
              fontFamily,
              fontSize: 58,
              fontWeight: 800,
              color: leftColor,
              textShadow: `0 0 20px ${leftColor}44`,
            }}
          >
            {leftLabel}
          </div>

          {/* Sub */}
          <div
            style={{
              fontFamily,
              fontSize: 40,
              fontWeight: 600,
              color: "rgba(255,255,255,0.6)",
              textAlign: "center",
            }}
          >
            {leftSub}
          </div>
        </div>

        {/* VS */}
        <div
          style={{
            fontFamily,
            fontSize: 96,
            fontWeight: 900,
            color: "rgba(255,255,255,0.85)",
            transform: `scale(${vsScale})`,
            letterSpacing: "0.1em",
            textShadow: "0 0 30px rgba(255,255,255,0.2)",
            marginTop: 40,
          }}
        >
          {visualData.vsText ?? "VS"}
        </div>

        {/* Right - System */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 20,
            flex: 1,
            opacity: rightOpacity,
            transform: `scale(${rightScale})`,
          }}
        >
          {/* Icon container with glow */}
          <div
            style={{
              position: "relative",
              width: 280,
              height: 280,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {/* Glow background */}
            <div
              style={{
                position: "absolute",
                width: 280,
                height: 280,
                borderRadius: "50%",
                background: `radial-gradient(circle, ${rightColor}30, ${rightColor}08)`,
                border: `3px solid ${rightColor}66`,
                boxShadow: `0 0 ${30 * glowPulse}px ${rightColor}44, inset 0 0 ${20 * glowPulse}px ${rightColor}11`,
              }}
            />
            {/* Stable ring */}
            <svg
              width={280}
              height={280}
              style={{
                position: "absolute",
                top: 0,
                left: 0,
              }}
            >
              <circle
                cx={140}
                cy={140}
                r={126}
                fill="none"
                stroke={rightColor}
                strokeWidth={2}
                strokeDasharray="8 6"
                opacity={0.4}
                style={{
                  transform: `rotate(${frame * 0.5}deg)`,
                  transformOrigin: "140px 140px",
                }}
              />
            </svg>
            {/* Icon */}
            <span style={{ fontSize: 110, zIndex: 1 }}>{rightIcon}</span>
          </div>

          {/* Label */}
          <div
            style={{
              fontFamily,
              fontSize: 58,
              fontWeight: 800,
              color: rightColor,
              textShadow: `0 0 20px ${rightColor}44`,
            }}
          >
            {rightLabel}
          </div>

          {/* Sub */}
          <div
            style={{
              fontFamily,
              fontSize: 40,
              fontWeight: 600,
              color: "rgba(255,255,255,0.6)",
              textAlign: "center",
            }}
          >
            {rightSub}
          </div>
        </div>
      </div>

      {/* Bottom text removed */}
    </div>
  );
};
