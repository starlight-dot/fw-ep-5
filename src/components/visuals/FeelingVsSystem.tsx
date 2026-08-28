import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

interface FeelingVsSystemProps {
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
      checklist?: string[];
    };
    vsText?: string;
    bottomText?: string;
    bottomTextStartFrame?: number;
  };
  accentColor: string;
}

export const FeelingVsSystem: React.FC<FeelingVsSystemProps> = ({
  visualData,
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const leftColor = visualData.left?.color ?? "#f97316";
  const rightColor = visualData.right?.color ?? "#22d3ee";
  const leftIcon = visualData.left?.icon ?? "😰";
  const rightIcon = visualData.right?.icon ?? "⚙️";
  const leftLabel = visualData.left?.label ?? "느낌 매매";
  const rightLabel = visualData.right?.label ?? "시스템 매매";
  const leftSub = visualData.left?.sub ?? "공포에 팔고, 과열에 산다";
  const rightSub = visualData.right?.sub ?? "감정 개입 없음";
  const checklist = visualData.right?.checklist ?? [];
  const bottomText = visualData.bottomText ?? "";
  const bottomTextStart = visualData.bottomTextStartFrame ?? Math.round(fps * 12);

  // Left appear
  const leftAppear = spring({
    frame: frame - 10,
    fps,
    config: { damping: 12, stiffness: 80, mass: 1 },
  });
  const leftOpacity = interpolate(leftAppear, [0, 1], [0, 1]);
  const leftX = interpolate(leftAppear, [0, 1], [-40, 0]);

  // Right appear
  const rightAppear = spring({
    frame: frame - 25,
    fps,
    config: { damping: 12, stiffness: 80, mass: 1 },
  });
  const rightOpacity = interpolate(rightAppear, [0, 1], [0, 1]);
  const rightX = interpolate(rightAppear, [0, 1], [40, 0]);

  // VS appear
  const vsAppear = spring({
    frame: frame - 18,
    fps,
    config: { damping: 8, stiffness: 100, mass: 1.2 },
  });
  const vsScale = interpolate(vsAppear, [0, 1], [0, 1]);

  // Chaotic chart line (left side) - irregular wobble
  const chartPoints: string[] = [];
  const chartWidth = 400;
  const chartHeight = 180;
  for (let x = 0; x <= chartWidth; x += 8) {
    const noise1 = Math.sin(x * 0.05 + frame * 0.08) * 30;
    const noise2 = Math.cos(x * 0.08 + frame * 0.12) * 20;
    const noise3 = Math.sin(x * 0.12 + frame * 0.05) * 15;
    const y = chartHeight / 2 + noise1 + noise2 + noise3;
    chartPoints.push(`${x},${Math.max(10, Math.min(chartHeight - 10, y))}`);
  }
  const chartPath = `M ${chartPoints.join(" L ")}`;

  // Left shake
  const shakeX = Math.sin(frame * 0.4) * 3;
  const shakeY = Math.cos(frame * 0.6) * 2;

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
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "center",
          width: "100%",
          gap: 50,
        }}
      >
        {/* Left - Feeling */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 20,
            flex: 1,
            opacity: leftOpacity,
            transform: `translateX(${leftX + shakeX}px) translateY(${shakeY}px)`,
          }}
        >
          {/* Icon */}
          <span style={{ fontSize: 100 }}>{leftIcon}</span>

          {/* Label */}
          <div
            style={{
              fontFamily,
              fontSize: 52,
              fontWeight: 800,
              color: leftColor,
              textShadow: `0 0 20px ${leftColor}44`,
            }}
          >
            {leftLabel}
          </div>

          {/* Chaotic chart */}
          <div
            style={{
              width: chartWidth,
              height: chartHeight,
              borderRadius: 16,
              background: "rgba(255,255,255,0.04)",
              border: `2px solid ${leftColor}33`,
              overflow: "hidden",
              position: "relative",
            }}
          >
            <svg width={chartWidth} height={chartHeight}>
              {/* Grid lines */}
              <line x1={0} y1={chartHeight / 2} x2={chartWidth} y2={chartHeight / 2} stroke="rgba(255,255,255,0.08)" strokeWidth={1} />
              <line x1={0} y1={chartHeight / 4} x2={chartWidth} y2={chartHeight / 4} stroke="rgba(255,255,255,0.04)" strokeWidth={1} />
              <line x1={0} y1={chartHeight * 3 / 4} x2={chartWidth} y2={chartHeight * 3 / 4} stroke="rgba(255,255,255,0.04)" strokeWidth={1} />
              {/* Chaotic line */}
              <path
                d={chartPath}
                fill="none"
                stroke={leftColor}
                strokeWidth={3}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={0.9}
              />
            </svg>
            {/* Red/green flashes */}
            <div
              style={{
                position: "absolute",
                top: 8,
                right: 10,
                fontFamily,
                fontSize: 20,
                fontWeight: 700,
                color: Math.sin(frame * 0.1) > 0 ? "#ef4444" : "#22c55e",
                opacity: 0.7,
              }}
            >
              {Math.sin(frame * 0.1) > 0 ? "▼ -3.2%" : "▲ +1.8%"}
            </div>
          </div>

          {/* Sub */}
          <div
            style={{
              fontFamily,
              fontSize: 32,
              fontWeight: 600,
              color: "rgba(255,255,255,0.5)",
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
            marginTop: 140,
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
            transform: `translateX(${rightX}px)`,
          }}
        >
          {/* Icon */}
          <span style={{ fontSize: 100 }}>{rightIcon}</span>

          {/* Label */}
          <div
            style={{
              fontFamily,
              fontSize: 52,
              fontWeight: 800,
              color: rightColor,
              textShadow: `0 0 20px ${rightColor}44`,
            }}
          >
            {rightLabel}
          </div>

          {/* Checklist */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 20,
              width: 440,
            }}
          >
            {checklist.map((item, i) => {
              const checkDelay = 35 + i * 25;
              const checkSpring = spring({
                frame: frame - checkDelay,
                fps,
                config: { damping: 10, stiffness: 80, mass: 1 },
              });
              const checkOpacity = interpolate(checkSpring, [0, 1], [0, 1]);
              const checkX = interpolate(checkSpring, [0, 1], [30, 0]);

              return (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 14,
                    opacity: checkOpacity,
                    transform: `translateX(${checkX}px)`,
                    padding: "18px 24px",
                    borderRadius: 12,
                    background: "rgba(34,211,238,0.06)",
                    border: "1px solid rgba(34,211,238,0.2)",
                  }}
                >
                  <span
                    style={{
                      fontSize: 30,
                      fontWeight: 900,
                      color: "#22c55e",
                      flexShrink: 0,
                    }}
                  >
                    ✓
                  </span>
                  <span
                    style={{
                      fontFamily,
                      fontSize: 28,
                      fontWeight: 600,
                      color: "rgba(255,255,255,0.8)",
                    }}
                  >
                    {item}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Sub */}
          {rightSub && (
            <div
              style={{
                fontFamily,
                fontSize: 32,
                fontWeight: 600,
                color: "rgba(255,255,255,0.5)",
                textAlign: "center",
                marginTop: 8,
              }}
            >
              {rightSub}
            </div>
          )}
        </div>
      </div>

      {/* Bottom text */}
      {bottomText && (
        <div
          style={{
            position: "absolute",
            bottom: 20,
            left: 0,
            right: 0,
            textAlign: "center",
            opacity: btOpacity,
            transform: `translateY(${btY}px)`,
          }}
        >
          <div
            style={{
              fontFamily,
              fontSize: 52,
              fontWeight: 800,
              color: "#ffffff",
              textShadow: `0 0 30px ${accentColor}66, 0 2px 8px rgba(0,0,0,0.6)`,
            }}
          >
            {bottomText}
          </div>
        </div>
      )}
    </div>
  );
};
