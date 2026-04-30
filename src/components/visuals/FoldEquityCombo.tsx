import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

interface FoldEquityComboProps {
  visualData: {
    leftLabel: string;
    rightLabel: string;
    leftValue: number;
    rightValue: number;
    leftColor: string;
    rightColor: string;
    formula: string;
    passiveLabel: string;
    passiveValue: number;
    activeLabel: string;
    activeValue: number;
    bonusLabel: string;
    bonusValue: number;
    bonusColor: string;
    bottomText: string;
    /** Seconds into the scene when the bottom section starts */
    bottomStartSec?: number;
  };
  accentColor: string;
}

/* ── Donut Chart ── */
function DonutChart({
  value,
  color,
  label,
  size,
  progress,
}: {
  value: number;
  color: string;
  label: string;
  size: number;
  progress: number;
}) {
  const r = size / 2 - 16;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * r;
  const filled = (value / 100) * circumference * progress;
  const strokeW = 28;

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
      {/* Label above donut */}
      <div
        style={{
          fontFamily,
          fontSize: 36,
          fontWeight: 800,
          color,
          letterSpacing: "0.02em",
          textShadow: `0 0 12px ${color}44`,
        }}
      >
        {label}
      </div>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {/* Background ring */}
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={strokeW} />
        {/* Filled arc */}
        <circle
          cx={cx} cy={cy} r={r}
          fill="none"
          stroke={color}
          strokeWidth={strokeW}
          strokeDasharray={`${filled} ${circumference}`}
          strokeLinecap="round"
          transform={`rotate(-90 ${cx} ${cy})`}
          style={{ filter: `drop-shadow(0 0 8px ${color}66)` }}
        />
        {/* Center percentage */}
        <text
          x={cx} y={cy + 4}
          textAnchor="middle"
          dominantBaseline="central"
          fill="white"
          fontFamily={fontFamily}
          fontSize={52}
          fontWeight={800}
        >
          {Math.round(value * progress)}%
        </text>
      </svg>
    </div>
  );
}

/* ── Horizontal Bar ── */
function HBar({
  label,
  value,
  maxValue,
  color,
  progress,
  bonus,
  bonusLabel,
  bonusColor,
  frame,
  fps,
  flashStartFrame,
}: {
  label: string;
  value: number;
  maxValue: number;
  color: string;
  progress: number;
  bonus?: number;
  bonusLabel?: string;
  bonusColor?: string;
  frame: number;
  fps: number;
  flashStartFrame?: number;
}) {
  const barW = 700;
  const baseWidth = (value / maxValue) * barW * progress;
  const bonusWidth = bonus ? (bonus / maxValue) * barW * progress : 0;

  // 3x flash for bonus label
  let bonusFlashOpacity = 1;
  if (bonus && flashStartFrame !== undefined && frame >= flashStartFrame) {
    const elapsed = frame - flashStartFrame;
    const cycle = elapsed % 12;
    const flashCount = Math.floor(elapsed / 12);
    if (flashCount < 3) {
      bonusFlashOpacity = cycle < 6 ? 1 : 0.3;
    }
  }

  return (
    <div style={{ display: "flex", alignItems: "flex-start", gap: 20, width: "100%" }}>
      <div style={{ fontFamily, fontSize: 24, fontWeight: 600, color: "rgba(255,255,255,0.7)", width: 140, textAlign: "right", marginTop: 6 }}>
        {label}
      </div>
      <div style={{ flex: 1, maxWidth: barW }}>
        <div style={{ position: "relative", height: 36 }}>
          {/* BG */}
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(255,255,255,0.06)", borderRadius: 18 }} />
          {/* Base bar */}
          <div
            style={{
              position: "absolute", top: 0, left: 0, bottom: 0,
              width: baseWidth + bonusWidth,
              borderRadius: 18,
              overflow: "hidden",
              display: "flex",
            }}
          >
            <div style={{ width: baseWidth, height: "100%", background: color }} />
            {bonusWidth > 0 && (
              <div style={{ width: bonusWidth, height: "100%", background: bonusColor || "#f59e0b", position: "relative" }}>
                <div style={{
                  position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
                  background: `repeating-linear-gradient(135deg, transparent, transparent 4px, rgba(255,255,255,0.15) 4px, rgba(255,255,255,0.15) 8px)`,
                }} />
              </div>
            )}
          </div>
          {/* Value label */}
          <div style={{
            position: "absolute", top: 0, bottom: 0,
            left: baseWidth + bonusWidth + 12,
            display: "flex", alignItems: "center",
            fontFamily, fontSize: 22, fontWeight: 700, color: "white",
            whiteSpace: "nowrap",
          }}>
            {value + (bonus || 0)}%
          </div>
        </div>
        {/* Bonus label below yellow bar */}
        {bonus && bonusLabel ? (
          <div style={{
            marginTop: 6,
            marginLeft: baseWidth,
            fontFamily, fontSize: 20, fontWeight: 700,
            color: bonusColor || "#f59e0b",
            opacity: bonusFlashOpacity,
            whiteSpace: "nowrap",
          }}>
            +{bonus}% {bonusLabel}
          </div>
        ) : null}
      </div>
    </div>
  );
}

export const FoldEquityCombo: React.FC<FoldEquityComboProps> = ({ visualData, accentColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Donut animation
  const donutProgress = spring({
    frame: frame - 10,
    fps,
    config: { damping: 20, stiffness: 40, mass: 1 },
  });

  // VS text
  const vsAppear = spring({
    frame: frame - 25,
    fps,
    config: { damping: 8, stiffness: 120, mass: 1 },
  });

  // Bottom section timing
  const bottomStart = Math.round((visualData.bottomStartSec ?? 8) * fps);

  // Formula
  const formulaAppear = spring({
    frame: frame - bottomStart,
    fps,
    config: { damping: 12, stiffness: 60, mass: 1 },
  });

  // Bars — same timing as formula
  const barProgress = spring({
    frame: frame - bottomStart,
    fps,
    config: { damping: 18, stiffness: 40, mass: 1 },
  });

  // Donut shrink: starts large, shrinks when bottom appears
  const donutShrink = spring({
    frame: frame - (bottomStart - 5),
    fps,
    config: { damping: 14, stiffness: 50, mass: 1 },
  });
  const donutScale = interpolate(donutShrink, [0, 1], [1.35, 1]);
  const donutTranslateY = interpolate(donutShrink, [0, 1], [80, 0]);

  // Divider
  const dividerWidth = interpolate(
    frame,
    [bottomStart - 10, bottomStart + 10],
    [0, 100],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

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
        gap: 0,
      }}
    >
      {/* ── Top: Donut charts with VS ── */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          transform: `scale(${donutScale}) translateY(${donutTranslateY}px)`,
          justifyContent: "center",
          gap: 100,
          marginBottom: 40,
        }}
      >
        <DonutChart
          value={visualData.leftValue}
          color={visualData.leftColor}
          label={visualData.leftLabel}
          size={220}
          progress={donutProgress}
        />

        <div
          style={{
            fontFamily,
            fontSize: 56,
            fontWeight: 900,
            color: "rgba(255,255,255,0.9)",
            textShadow: "0 0 20px rgba(255,255,255,0.2)",
            transform: `scale(${interpolate(vsAppear, [0, 1], [0, 1])})`,
            letterSpacing: "0.05em",
          }}
        >
          VS
        </div>

        <DonutChart
          value={visualData.rightValue}
          color={visualData.rightColor}
          label={visualData.rightLabel}
          size={220}
          progress={donutProgress}
        />
      </div>

      {/* ── Bottom section: divider + formula + bars — all appear together ── */}
      <div
        style={{
          opacity: interpolate(formulaAppear, [0, 1], [0, 1]),
          transform: `translateY(${interpolate(formulaAppear, [0, 1], [30, 0])}px)`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          width: "100%",
        }}
      >
        {/* Divider */}
        <div
          style={{
            width: `${dividerWidth}%`,
            maxWidth: 800,
            height: 2,
            background: `linear-gradient(90deg, transparent, rgba(255,255,255,0.15), transparent)`,
            marginBottom: 36,
          }}
        />

        {/* Formula */}
        <div
          style={{
            fontFamily,
            fontSize: 36,
            fontWeight: 700,
            color: "white",
            textAlign: "center",
            marginBottom: 32,
            padding: "14px 40px",
            background: "rgba(255,255,255,0.05)",
            borderRadius: 16,
            border: `1px solid ${visualData.bonusColor || "#f59e0b"}44`,
          }}
        >
          {visualData.formula.split("+").map((part, i) => (
            <React.Fragment key={i}>
              {i > 0 && <span style={{ color: visualData.bonusColor || "#f59e0b", margin: "0 6px" }}>+</span>}
              {i === visualData.formula.split("+").length - 1 ? (
                <span style={{ color: visualData.bonusColor || "#f59e0b" }}>{part}</span>
              ) : (
                <span>{part}</span>
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Bar charts */}
        <div style={{ display: "flex", flexDirection: "column", gap: 24, width: "100%", maxWidth: 900, alignItems: "center" }}>
          <HBar
            label={visualData.passiveLabel}
            value={visualData.passiveValue}
            maxValue={100}
            color="rgba(255,255,255,0.25)"
            progress={barProgress}
            frame={frame}
            fps={fps}
          />
          <HBar
            label={visualData.activeLabel}
            value={visualData.passiveValue}
            maxValue={100}
            color="rgba(255,255,255,0.25)"
            progress={barProgress}
            bonus={visualData.bonusValue}
            bonusLabel={visualData.bonusLabel}
            bonusColor={visualData.bonusColor || "#f59e0b"}
            frame={frame}
            fps={fps}
            flashStartFrame={bottomStart + 45}
          />
        </div>
      </div>
    </div>
  );
};
