import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

interface ValueBetChartProps {
  visualData: {
    optimal: number;
    tooSmall: number;
    tooBig: number;
    optimalLabel: string;
    bottomText?: string;
    bottomTextStartSec?: number;
    chartStartSec?: number;
    blinkStartSec?: number;
    optimalSubText?: string;
    cards?: Array<{ emoji: string; text: string }>;
  };
  accentColor: string;
}

export const ValueBetChart: React.FC<ValueBetChartProps> = ({
  visualData,
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cards = visualData.cards || [
    { emoji: "🃏", text: "상대를 폴드시켜\n팟을 가져온다" },
    { emoji: "💰", text: "상대가 콜하게 만들어\n팟을 키운다" },
  ];

  // Phase timing
  const chartStartFrame = Math.round((visualData.chartStartSec ?? 20.8) * fps);
  const blinkStartFrame = Math.round((visualData.blinkStartSec ?? 26.8) * fps);

  // Phase 1: "베팅의 목적" centered large
  // Phase 2: slide left + chart appears
  const slideProgress = spring({
    frame: frame - chartStartFrame,
    fps,
    config: { damping: 15, stiffness: 50, mass: 1.2 },
  });

  // "베팅의 목적" header: same size always
  const HEADER_FONT_SIZE = 32;

  // Card animations - appear early in centered phase
  const card1Progress = spring({
    frame: frame - 15,
    fps,
    config: { damping: 12, stiffness: 60, mass: 1 },
  });
  const card2Progress = spring({
    frame: frame - 30,
    fps,
    config: { damping: 12, stiffness: 60, mass: 1 },
  });

  // Chart animation - starts at chartStartFrame
  const CHART_W = 680;
  const CHART_H = 560;
  const MARGIN = { top: 40, right: 40, bottom: 190, left: 60 };
  const plotW = CHART_W - MARGIN.left - MARGIN.right;
  const plotH = CHART_H - MARGIN.top - MARGIN.bottom;

  const chartAppear = spring({
    frame: frame - chartStartFrame - 5,
    fps,
    config: { damping: 15, stiffness: 50, mass: 1.2 },
  });

  const curveProgress = spring({
    frame: frame - chartStartFrame - 15,
    fps,
    config: { damping: 25, stiffness: 40, mass: 2 },
  });

  // Generate bell-curve points
  const points: { x: number; y: number }[] = [];
  for (let i = 0; i <= 100; i += 2) {
    const opt = visualData.optimal;
    const sigma = 25;
    const y = Math.exp(-((i - opt) ** 2) / (2 * sigma ** 2)) * 100;
    points.push({ x: i, y });
  }

  const toSvgX = (x: number) => MARGIN.left + (x / 100) * plotW;
  const toSvgY = (y: number) => MARGIN.top + plotH - (y / 100) * plotH;

  const pathD = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${toSvgX(p.x)} ${toSvgY(p.y)}`)
    .join(" ");

  // Optimal marker
  const markerProgress = spring({
    frame: frame - chartStartFrame - 40,
    fps,
    config: { damping: 10, stiffness: 100, mass: 0.8 },
  });

  // Zone labels
  const labelProgress = spring({
    frame: frame - chartStartFrame - 50,
    fps,
    config: { damping: 15, stiffness: 80, mass: 1 },
  });
  const labelOpacity = interpolate(labelProgress, [0, 1], [0, 1]);

  const optX = toSvgX(visualData.optimal);
  const optY = toSvgY(100);

  // Blink animation for 최적 베팅 (3 blinks)
  const blinkLocalFrame = frame - blinkStartFrame;
  const blinkCycleDuration = 12; // frames per blink cycle
  let optimalLabelOpacity = labelOpacity;
  if (blinkLocalFrame >= 0 && blinkLocalFrame < blinkCycleDuration * 6) {
    const cycle = blinkLocalFrame % (blinkCycleDuration * 2);
    if (cycle < blinkCycleDuration) {
      optimalLabelOpacity = interpolate(cycle, [0, blinkCycleDuration / 2, blinkCycleDuration], [1, 0.15, 1]);
    }
  }

  // Optimal sub text
  const subTextProgress = spring({
    frame: frame - blinkStartFrame - blinkCycleDuration * 6,
    fps,
    config: { damping: 15, stiffness: 80, mass: 1 },
  });

  // Card section width
  const CARD_W = 750;
  // Initial scale bigger for centered phase
  const cardScale = interpolate(slideProgress, [0, 1], [1.15, 1]);

  const renderCard = (card: { emoji: string; text: string }, progress: number, scale: number) => (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: Math.round(interpolate(scale, [1, 1.15], [24, 32])),
        padding: `${Math.round(interpolate(scale, [1, 1.15], [30, 40]))}px ${Math.round(interpolate(scale, [1, 1.15], [40, 52]))}px`,
        background: "rgba(255,255,255,0.06)",
        border: "1.5px solid rgba(255,255,255,0.12)",
        borderRadius: 18,
        opacity: interpolate(progress, [0, 1], [0, 1]),
        transform: `translateX(${interpolate(progress, [0, 1], [-30, 0])}px)`,
        width: "100%",
      }}
    >
      <div style={{ fontSize: Math.round(interpolate(scale, [1, 1.15], [48, 58])), lineHeight: 1, flexShrink: 0 }}>{card.emoji}</div>
      <div
        style={{
          fontFamily,
          fontSize: Math.round(interpolate(scale, [1, 1.15], [28, 34])),
          fontWeight: 600,
          color: "rgba(255,255,255,0.9)",
          lineHeight: 1.4,
          whiteSpace: "nowrap",
        }}
      >
        {card.text.split("\n").join(" ")}
      </div>
    </div>
  );

  // Layout: equal gaps on both sides
  // Total = 1920, cards=750, chart=680, remaining=490, gap=490/3≈163
  const GAP = 163;
  const cardLeft = interpolate(slideProgress, [0, 1], [960 - (CARD_W * cardScale) / 2, GAP]);
  const cardTop = interpolate(slideProgress, [0, 1], [60, 100]);

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
      }}
    >
      {/* Cards section - absolute positioned for true centering */}
      <div
        style={{
          position: "absolute",
          left: cardLeft,
          top: cardTop,
          width: CARD_W,
          display: "flex",
          flexDirection: "column",
          gap: 18,
          transform: `scale(${cardScale})`,
          transformOrigin: "top left",
        }}
      >
        <div
          style={{
            fontFamily,
            fontSize: HEADER_FONT_SIZE,
            fontWeight: 700,
            color: "#e8b84a",
            letterSpacing: "0.05em",
            opacity: interpolate(card1Progress, [0, 1], [0, 1]),
            transform: `translateY(${interpolate(card1Progress, [0, 1], [-15, 0])}px)`,
            textShadow: "0 0 20px rgba(232,184,74,0.3)",
            textAlign: "center",
          }}
        >
          베팅의 목적
        </div>
        {renderCard(cards[0], card1Progress, cardScale)}
        {renderCard(cards[1], card2Progress, cardScale)}
      </div>

      {/* Chart - appears at chartStartSec */}
      <div
        style={{
          position: "absolute",
          right: GAP,
          top: "50%",
          transform: `translateY(-50%) scale(${interpolate(chartAppear, [0, 1], [0.85, 1])})`,
          transformOrigin: "center center",
          opacity: interpolate(chartAppear, [0, 1], [0, 1]),
        }}
      >
          <svg
            width={CHART_W}
            height={CHART_H}
            viewBox={`0 0 ${CHART_W} ${CHART_H}`}
            style={{ overflow: "visible" }}
          >
            {/* Grid lines */}
            {[0, 25, 50, 75, 100].map((v) => (
              <line
                key={v}
                x1={MARGIN.left}
                y1={toSvgY(v)}
                x2={CHART_W - MARGIN.right}
                y2={toSvgY(v)}
                stroke="rgba(255,255,255,0.06)"
                strokeWidth="1"
              />
            ))}

            {/* Axes */}
            <line
              x1={MARGIN.left} y1={MARGIN.top}
              x2={MARGIN.left} y2={CHART_H - MARGIN.bottom}
              stroke="rgba(255,255,255,0.2)" strokeWidth="2"
            />
            <line
              x1={MARGIN.left} y1={CHART_H - MARGIN.bottom}
              x2={CHART_W - MARGIN.right} y2={CHART_H - MARGIN.bottom}
              stroke="rgba(255,255,255,0.2)" strokeWidth="2"
            />

            {/* Y axis label */}
            <text
              x={MARGIN.left - 15} y={MARGIN.top - 12}
              textAnchor="middle"
              fill="rgba(255,255,255,0.5)"
              fontSize="24" fontFamily={fontFamily} fontWeight="600"
            >
              기댓값
            </text>

            {/* Danger zones - symmetric */}
            <rect
              x={MARGIN.left} y={MARGIN.top}
              width={(25 / 100) * plotW} height={plotH}
              fill="rgba(239,68,68,0.06)" opacity={labelOpacity}
            />
            <rect
              x={toSvgX(75)} y={MARGIN.top}
              width={(25 / 100) * plotW} height={plotH}
              fill="rgba(239,68,68,0.06)" opacity={labelOpacity}
            />

            {/* Optimal zone - centered */}
            <rect
              x={toSvgX(35)} y={MARGIN.top}
              width={(30 / 100) * plotW} height={plotH}
              fill={`${accentColor}08`} opacity={labelOpacity}
            />

            {/* Curve */}
            <path
              d={pathD}
              fill="none"
              stroke={accentColor}
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeDasharray={1200}
              strokeDashoffset={interpolate(curveProgress, [0, 1], [1200, 0])}
              style={{ filter: `drop-shadow(0 0 8px ${accentColor}44)` }}
            />

            {/* Fill under curve */}
            <path
              d={`${pathD} L ${toSvgX(100)} ${toSvgY(0)} L ${toSvgX(0)} ${toSvgY(0)} Z`}
              fill={`${accentColor}10`}
              opacity={interpolate(curveProgress, [0.5, 1], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })}
            />

            {/* Zone labels */}
            <text
              x={toSvgX(12)} y={CHART_H - MARGIN.bottom + 38}
              textAnchor="middle" fill="#ef4444"
              fontSize="26" fontFamily={fontFamily} fontWeight="700"
              opacity={labelOpacity}
            >
              너무 작음
            </text>
            <text
              x={toSvgX(visualData.optimal)} y={CHART_H - MARGIN.bottom + 38}
              textAnchor="middle" fill={accentColor}
              fontSize="28" fontFamily={fontFamily} fontWeight="800"
              opacity={optimalLabelOpacity}
              style={{ filter: optimalLabelOpacity < 0.5 ? `drop-shadow(0 0 16px ${accentColor})` : "none" }}
            >
              {visualData.optimalLabel}
            </text>

            {/* Optimal sub text - arrow + text after blinks */}
            {visualData.optimalSubText && (
              <g opacity={interpolate(subTextProgress, [0, 1], [0, 1])}>
                {/* Arrow down from 최적 베팅 */}
                <line
                  x1={toSvgX(visualData.optimal)}
                  y1={CHART_H - MARGIN.bottom + 44}
                  x2={toSvgX(visualData.optimal)}
                  y2={CHART_H - MARGIN.bottom + 62}
                  stroke={accentColor}
                  strokeWidth="2.5"
                />
                <polygon
                  points={`${optX - 6},${CHART_H - MARGIN.bottom + 58} ${optX + 6},${CHART_H - MARGIN.bottom + 58} ${optX},${CHART_H - MARGIN.bottom + 68}`}
                  fill={accentColor}
                />
                {/* Sub text */}
                <text
                  x={CHART_W / 2} y={CHART_H - MARGIN.bottom + 110}
                  textAnchor="middle" fill="rgba(255,255,255,0.85)"
                  fontSize="32" fontFamily={fontFamily} fontWeight="700"
                >
                  {visualData.optimalSubText}
                </text>
              </g>
            )}

            <text
              x={toSvgX(88)} y={CHART_H - MARGIN.bottom + 38}
              textAnchor="middle" fill="#ef4444"
              fontSize="26" fontFamily={fontFamily} fontWeight="700"
              opacity={labelOpacity}
            >
              너무 큼
            </text>

            {/* Optimal marker */}
            <circle
              cx={optX} cy={optY}
              r={interpolate(markerProgress, [0, 1], [0, 10])}
              fill={accentColor}
              opacity={interpolate(markerProgress, [0, 1], [0, 1])}
              style={{ filter: `drop-shadow(0 0 12px ${accentColor}88)` }}
            />
            <line
              x1={optX} y1={optY}
              x2={optX} y2={CHART_H - MARGIN.bottom}
              stroke={accentColor} strokeWidth="2"
              strokeDasharray="6 4"
              opacity={interpolate(markerProgress, [0, 1], [0, 0.5])}
            />
          </svg>
      </div>
    </div>
  );
};
