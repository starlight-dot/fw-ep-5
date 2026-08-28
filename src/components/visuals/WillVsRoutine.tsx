import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

interface WillVsRoutineProps {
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
  };
  accentColor: string;
}

export const WillVsRoutine: React.FC<WillVsRoutineProps> = ({
  visualData,
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const leftColor = visualData.left?.color ?? "#f97316";
  const rightColor = visualData.right?.color ?? "#22d3ee";
  const leftIcon = visualData.left?.icon ?? "💪";
  const rightIcon = visualData.right?.icon ?? "📅";
  const leftLabel = visualData.left?.label ?? "의지력";
  const rightLabel = visualData.right?.label ?? "고정 루틴";
  const leftSub = visualData.left?.sub ?? "작심삼일";
  const rightSub = visualData.right?.sub ?? "감정과 무관하게 지속된다";
  const bottomText = visualData.bottomText ?? "";
  const bottomTextStart = visualData.bottomTextStartFrame ?? Math.round(fps * 10);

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

  // === Left: Energy gauge draining (like scene 11 stack bar) ===
  const gaugeWidth = 340;
  const gaugeHeight = 48;
  const drainStart = 30;
  const drainEnd = 200;
  const fillRatio = interpolate(frame, [drainStart, drainEnd], [1, 0.08], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // Stack bar color: green → yellow → red (same as PokerPush)
  const gaugeR = Math.round(interpolate(fillRatio, [0.3, 0.7, 1], [239, 234, 34], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const gaugeG = Math.round(interpolate(fillRatio, [0.3, 0.7, 1], [68, 179, 197], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const gaugeB = Math.round(interpolate(fillRatio, [0.3, 0.7, 1], [68, 8, 94], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const gaugeColor = `rgb(${gaugeR},${gaugeG},${gaugeB})`;

  // Shake when low
  const isLow = fillRatio < 0.3;
  const shakeX = isLow ? Math.sin(frame * 0.6) * 3 : 0;
  const shakeY = isLow ? Math.cos(frame * 0.8) * 2 : 0;

  // === Right: Daily check streak ===
  const checkDays = 7;
  const checkStartFrame = 35;
  const checkInterval = 18;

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
          width: "85%",
          gap: 30,
        }}
      >
        {/* Left - Will */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            flex: 1,
            opacity: leftOpacity,
            transform: `translateX(${leftX + shakeX}px) translateY(${shakeY}px)`,
          }}
        >
          {/* Row 1: Icon (height 140) */}
          <div style={{ height: 140, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span style={{ fontSize: 120 }}>{leftIcon}</span>
          </div>

          {/* Row 2: Label (height 80) */}
          <div style={{ height: 80, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div
              style={{
                fontFamily,
                fontSize: 60,
                fontWeight: 800,
                color: leftColor,
                textShadow: `0 0 20px ${leftColor}44`,
              }}
            >
              {leftLabel}
            </div>
          </div>

          {/* Row 3: Gauge (height 140) */}
          <div style={{ height: 140, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", width: gaugeWidth }}>
            <div
              style={{
                width: "100%",
                height: gaugeHeight,
                backgroundColor: "rgba(255,255,255,0.08)",
                borderRadius: 20,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${fillRatio * 100}%`,
                  height: "100%",
                  backgroundColor: gaugeColor,
                  borderRadius: 16,
                  boxShadow: `0 0 20px ${gaugeColor}66`,
                }}
              />
            </div>
            <div
              style={{
                fontFamily,
                fontSize: 48,
                fontWeight: 800,
                color: gaugeColor,
                textShadow: `0 0 15px ${gaugeColor}44`,
                marginTop: 8,
              }}
            >
              {Math.round(fillRatio * 100)}%
            </div>
          </div>

          {/* Row 4: Sub text (height 60) */}
          <div style={{ height: 60, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div
              style={{
                fontFamily,
                fontSize: 36,
                fontWeight: 600,
                color: "#ffffff",
                textAlign: "center",
                opacity: (() => {
                  const allCheckedFrame = checkStartFrame + (checkDays - 1) * checkInterval;
                  const subAppear = spring({
                    frame: frame - (allCheckedFrame + 10),
                    fps,
                    config: { damping: 12, stiffness: 80, mass: 1 },
                  });
                  return interpolate(subAppear, [0, 1], [0, 1]);
                })(),
              }}
            >
              😵 {leftSub}
            </div>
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

        {/* Right - Routine */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            flex: 1,
            opacity: rightOpacity,
            transform: `translateX(${rightX}px)`,
          }}
        >
          {/* Row 1: Icon (height 140) */}
          <div style={{ height: 140, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span style={{ fontSize: 120 }}>{rightIcon}</span>
          </div>

          {/* Row 2: Label (height 80) */}
          <div style={{ height: 80, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div
              style={{
                fontFamily,
                fontSize: 60,
                fontWeight: 800,
                color: rightColor,
                textShadow: `0 0 20px ${rightColor}44`,
              }}
            >
              {rightLabel}
            </div>
          </div>

          {/* Row 3: Daily checks (height 140) */}
          <div style={{ height: 140, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
            <div
              style={{
                display: "flex",
                gap: 8,
                justifyContent: "center",
              }}
            >
              {["월", "화", "수", "목", "금", "토", "일"].map((dayName, dayIdx) => {
                const dayDelay = checkStartFrame + dayIdx * checkInterval;
                const daySpring = spring({
                  frame: frame - dayDelay,
                  fps,
                  config: { damping: 8, stiffness: 150, mass: 1 },
                });
                const checkScale = interpolate(daySpring, [0, 1], [2.5, 1]);
                const checkOpacity = interpolate(daySpring, [0, 0.3, 1], [0, 1, 1]);
                const isChecked = frame >= dayDelay;

                return (
                  <div
                    key={dayIdx}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <div
                      style={{
                        fontFamily,
                        fontSize: 20,
                        fontWeight: 700,
                        color: isChecked ? "rgba(34,197,94,0.9)" : "rgba(255,255,255,0.4)",
                      }}
                    >
                      {dayName}
                    </div>
                    <div
                      style={{
                        width: 46,
                        height: 46,
                        borderRadius: 10,
                        background: isChecked
                          ? "rgba(34,197,94,0.2)"
                          : "rgba(255,255,255,0.06)",
                        border: isChecked
                          ? "2px solid rgba(34,197,94,0.5)"
                          : "2px solid rgba(255,255,255,0.1)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {isChecked && checkOpacity > 0 && (
                        <span
                          style={{
                            fontSize: 26,
                            fontWeight: 900,
                            color: "#22c55e",
                            transform: `scale(${checkScale})`,
                            opacity: checkOpacity,
                          }}
                        >
                          ✓
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Row 4: Streak counter (height 60) */}
          <div style={{ height: 60, display: "flex", alignItems: "center", justifyContent: "center" }}>
            {(() => {
              const allCheckedFrame = checkStartFrame + (checkDays - 1) * checkInterval;
              const streakAppear = spring({
                frame: frame - (allCheckedFrame + 10),
                fps,
                config: { damping: 12, stiffness: 80, mass: 1 },
              });
              const streakOpacity = interpolate(streakAppear, [0, 1], [0, 1]);
              return (
                <div
                  style={{
                    fontFamily,
                    fontSize: 36,
                    fontWeight: 600,
                    color: "#ffffff",
                    opacity: streakOpacity,
                  }}
                >
                  🔥 7일 연속
                </div>
              );
            })()}
          </div>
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
              textShadow: "0 2px 8px rgba(0,0,0,0.6)",
            }}
          >
            <span style={{ color: leftColor, textShadow: `0 0 30px ${leftColor}44` }}>멘탈은 흔들리지만, </span>
            <span style={{ color: rightColor, textShadow: `0 0 30px ${rightColor}44` }}>시스템은 버틴다.</span>
          </div>
        </div>
      )}
    </div>
  );
};
