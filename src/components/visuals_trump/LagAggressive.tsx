import React, { useMemo } from "react";
import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { VisualProps } from "./types";

interface LadderStep {
  value: string;
  bet: string;
}
interface AggressiveData {
  ladder?: LadderStep[];
  principle?: string;
}

// ───── 단일 SVG 좌표계 (screen coords) ─────
const SCREEN_W = 1920;
const SCREEN_H = 1080;
const SAFE = { x: 80, y: 280, w: 1760, h: 740 };

// ───── ChipColumn 상수 ─────
const CHIP_HEIGHT = 16;
const CHIP_WIDTH = 160;
const NUMBER_FONT_SIZE = 72;
const LABEL_FONT_SIZE = 28;
const GAP_NUM_TO_CHIP = 40;
const GAP_LABEL_TO_NUM = 12;

// ───── 색상 ─────
const LABEL_FILL = "#FFFFFF";
const NUMBER_FILL = "#FF3B3B";
const NUMBER_FILL_EMPHASIS = "#FFD23F"; // 5-BET 강조: 노란-금색
const CHIP_FILL = "#dc2626";
const CHIP_STROKE = "#ef4444";
const CHIP_FILL_EMPHASIS = "#f97316"; // 5-BET 강조: 오렌지
const CHIP_STROKE_EMPHASIS = "#fb923c";

// ───── 컬럼 정의 ─────
type ColumnSpec = {
  centerX: number;
  baseY: number;
  chipCount: number;
  label: string;
  number: string;
  numericValue: number;
};

const COLUMNS: ColumnSpec[] = [
  { centerX: 460, baseY: 940, chipCount: 5, label: "3-BET", number: "10%", numericValue: 10 },
  { centerX: 960, baseY: 820, chipCount: 10, label: "4-BET", number: "25%", numericValue: 25 },
  { centerX: 1460, baseY: 700, chipCount: 16, label: "5-BET", number: "50%", numericValue: 50 },
];

// ───── 화살표 정의 ─────
const ARROW_END_BUFFER = 20;
type Point = { x: number; y: number };
type ArrowSpec = { from: Point; to: Point };

const ARROWS: ArrowSpec[] = [
  { from: { x: 545, y: 860 }, to: { x: 860, y: 660 } },
  { from: { x: 1045, y: 660 }, to: { x: 1360, y: 444 } },
];

// ───── 타이밍 (총 570f / 19s @30fps) ─────
const PILE_STARTS = [60, 210, 390];
const CHIP_DELAYS = [8, 6, 5]; // 후반 컬럼일수록 빠르게 (가속)
const ARROW_STARTS = [150, 330];
const ARROW_DURATION = 60;
const COUNTUP_DURATION = 30;
const TEXT_FADE = 24;
const SHOCKWAVE_DURATION = 30;
const FINAL_CAPTION_START = 510;
const ALL_ACTIVE_FRAME = 480; // 5-BET 칩 다 쌓인 시점 ~

function chipsLandFrame(colIdx: number): number {
  const c = COLUMNS[colIdx];
  return PILE_STARTS[colIdx] + (c.chipCount - 1) * CHIP_DELAYS[colIdx] + 10;
}

function isActive(colIdx: number, frame: number): boolean {
  if (frame >= ALL_ACTIVE_FRAME) return true;
  if (frame < PILE_STARTS[0]) return false;
  if (frame < PILE_STARTS[1]) return colIdx === 0;
  if (frame < PILE_STARTS[2]) return colIdx === 1;
  return colIdx === 2;
}

// ───── 칩 드롭 ─────
function chipDrop(
  frame: number,
  startFrame: number,
  index: number,
  perChipDelay: number,
  fps: number,
): { y: number; opacity: number } {
  const local = frame - startFrame - index * perChipDelay;
  if (local < 0) return { y: -120, opacity: 0 };
  const y = spring({
    frame: local,
    fps,
    from: -220,
    to: 0,
    config: { damping: 13, mass: 0.7, stiffness: 160 },
  });
  const opacity = interpolate(local, [0, 6], [0, 1], {
    extrapolateRight: "clamp",
  });
  return { y, opacity };
}

// ───── 카메라 흔들림 (각 컬럼 등장 마지막 프레임마다 충격) ─────
function cameraShake(frame: number): { x: number; y: number } {
  const shakes = [
    { at: chipsLandFrame(0), amp: 4, dur: 8 },
    { at: chipsLandFrame(1), amp: 4, dur: 8 },
    { at: chipsLandFrame(2), amp: 8, dur: 16 },
  ];
  let x = 0;
  let y = 0;
  for (const s of shakes) {
    const local = frame - s.at;
    if (local >= 0 && local < s.dur) {
      const decay = 1 - local / s.dur;
      x += Math.sin(local * 1.9) * s.amp * decay;
      y += Math.cos(local * 2.1) * s.amp * decay * 0.6;
    }
  }
  return { x, y };
}

// ───── 충격파 링 ─────
function shockwave(
  frame: number,
  atFrame: number,
): { r: number; opacity: number } {
  const local = frame - atFrame;
  if (local < 0 || local > SHOCKWAVE_DURATION) return { r: 0, opacity: 0 };
  const t = local / SHOCKWAVE_DURATION;
  return { r: t * 200, opacity: 0.8 * (1 - t) };
}

// ───── 레이아웃 ─────
type ColumnLayout = ColumnSpec & {
  chipTopY: number;
  numberTopY: number;
  labelTopY: number;
};

function computeLayout(c: ColumnSpec): ColumnLayout {
  const chipStackHeight = c.chipCount * CHIP_HEIGHT;
  const chipTopY = c.baseY - chipStackHeight;
  const numberTopY = chipTopY - GAP_NUM_TO_CHIP - NUMBER_FONT_SIZE;
  const labelTopY = numberTopY - GAP_LABEL_TO_NUM - LABEL_FONT_SIZE;
  return { ...c, chipTopY, numberTopY, labelTopY };
}

// ───── ChipColumn (z-order 분리) ─────
type ChipColumnProps = {
  spec: ColumnSpec;
  layer: "chips" | "text";
  startFrame: number;
  textOpacity: number;
  numberDisplay: string;
  frame: number;
  fps: number;
  perChipDelay: number;
  emphasis: boolean;
  active: boolean;
  finalPulse: number;
};

const ChipColumn: React.FC<ChipColumnProps> = ({
  spec,
  layer,
  startFrame,
  textOpacity,
  numberDisplay,
  frame,
  fps,
  perChipDelay,
  emphasis,
  active,
  finalPulse,
}) => {
  const layout = useMemo(() => computeLayout(spec), [spec]);
  const { centerX, baseY, chipCount } = spec;

  const allChipsLanded = startFrame + chipCount * perChipDelay + 12;
  const emphasisActive = emphasis && frame >= allChipsLanded;
  const emphasisLocal = frame - allChipsLanded;
  const shakeX = emphasisActive ? Math.sin(emphasisLocal * 0.45) * 2 : 0;
  const shakeY = emphasisActive ? Math.cos(emphasisLocal * 0.55) * 1.2 : 0;
  const numberPulse = emphasisActive
    ? 1 + Math.sin(emphasisLocal * 0.32) * 0.06
    : 1;

  // 활성 상태 → 글로우 강도 + opacity dim
  const dimAlpha = active ? 1 : 0.6;
  const glowBlur = active ? 24 : 8;
  const glowColor = emphasis ? "255,210,63" : "255,59,59";

  if (layer === "chips") {
    return (
      <g
        transform={`translate(${shakeX} ${shakeY}) scale(${finalPulse})`}
        style={{
          transformOrigin: `${centerX}px ${baseY}px`,
          filter: `drop-shadow(0 0 ${glowBlur}px rgba(${glowColor},0.6))`,
        }}
      >
        {Array.from({ length: chipCount }).map((_, i) => {
          const cy = baseY - CHIP_HEIGHT / 2 - i * CHIP_HEIGHT;
          const drop = chipDrop(frame, startFrame, i, perChipDelay, fps);
          return (
            <ellipse
              key={i}
              cx={centerX}
              cy={cy + drop.y * 0.3}
              rx={CHIP_WIDTH / 2}
              ry={CHIP_HEIGHT / 2}
              fill={emphasis ? CHIP_FILL_EMPHASIS : CHIP_FILL}
              stroke={emphasis ? CHIP_STROKE_EMPHASIS : CHIP_STROKE}
              strokeWidth={emphasis ? 1.8 : 1.4}
              opacity={drop.opacity * dimAlpha}
            />
          );
        })}
      </g>
    );
  }

  // layer === 'text'
  const numberFill = emphasis ? NUMBER_FILL_EMPHASIS : NUMBER_FILL;
  const numberFilter = emphasis
    ? `drop-shadow(0 0 ${10 + (numberPulse - 1) * 80}px rgba(255,210,63,0.85)) drop-shadow(0 0 24px rgba(255,210,63,0.5))`
    : active
      ? `drop-shadow(0 0 14px rgba(255,59,59,0.7))`
      : undefined;
  return (
    <g opacity={textOpacity * dimAlpha}>
      <text
        x={layout.centerX}
        y={layout.labelTopY}
        textAnchor="middle"
        dominantBaseline="hanging"
        fontSize={LABEL_FONT_SIZE}
        fontWeight={500}
        letterSpacing={3}
        fill={LABEL_FILL}
      >
        {layout.label}
      </text>
      <g
        transform={`translate(${layout.centerX} ${layout.numberTopY + NUMBER_FONT_SIZE / 2}) scale(${numberPulse * finalPulse}) translate(${-layout.centerX} ${-(layout.numberTopY + NUMBER_FONT_SIZE / 2)}) translate(${shakeX} ${shakeY})`}
        style={emphasis || active ? { filter: numberFilter } : undefined}
      >
        <text
          x={layout.centerX}
          y={layout.numberTopY}
          textAnchor="middle"
          dominantBaseline="hanging"
          fontSize={NUMBER_FONT_SIZE}
          fontWeight={emphasis ? 800 : 700}
          fill={numberFill}
        >
          {numberDisplay}
        </text>
      </g>
    </g>
  );
};

// ───── 화살표 (그리기 + 흐름) ─────
const Arrow: React.FC<{
  spec: ArrowSpec;
  drawProgress: number;
  dashFlow: number;
  flowing: boolean;
}> = ({ spec, drawProgress, dashFlow, flowing }) => {
  const dx = spec.to.x - spec.from.x;
  const dy = spec.to.y - spec.from.y;
  const len = Math.hypot(dx, dy);
  const ux = dx / len;
  const uy = dy / len;
  const tip: Point = {
    x: spec.to.x - ux * ARROW_END_BUFFER,
    y: spec.to.y - uy * ARROW_END_BUFFER,
  };
  const cur: Point = {
    x: spec.from.x + (tip.x - spec.from.x) * drawProgress,
    y: spec.from.y + (tip.y - spec.from.y) * drawProgress,
  };

  const HEAD_LEN = 20;
  const HEAD_W = 14;
  const hbx = tip.x - ux * HEAD_LEN;
  const hby = tip.y - uy * HEAD_LEN;
  const px = -uy;
  const py = ux;
  const headPoints = [
    `${tip.x},${tip.y}`,
    `${hbx + (px * HEAD_W) / 2},${hby + (py * HEAD_W) / 2}`,
    `${hbx - (px * HEAD_W) / 2},${hby - (py * HEAD_W) / 2}`,
  ].join(" ");

  return (
    <g style={{ filter: "drop-shadow(0 0 8px rgba(255,59,59,0.6))" }}>
      <line
        x1={spec.from.x}
        y1={spec.from.y}
        x2={cur.x}
        y2={cur.y}
        stroke={NUMBER_FILL}
        strokeWidth={5}
        strokeLinecap="round"
        strokeDasharray={flowing ? "12 8" : undefined}
        strokeDashoffset={flowing ? dashFlow : undefined}
      />
      {drawProgress > 0.95 ? (
        <polygon points={headPoints} fill={NUMBER_FILL} />
      ) : null}
    </g>
  );
};

// ───── 메인 컴포넌트 ─────
export const LagAggressive: React.FC<VisualProps<AggressiveData>> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const easeOut = Easing.out(Easing.cubic);

  const shake = cameraShake(frame);

  // 카운트업 표시값
  const numberDisplays = COLUMNS.map((c, i) => {
    const start = chipsLandFrame(i);
    const t = interpolate(frame, [start, start + COUNTUP_DURATION], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: easeOut,
    });
    return `${Math.round(c.numericValue * t)}%`;
  });

  // 화살표 흐름 주기 (510 이후 더 빠르게)
  const flowPeriod = frame >= FINAL_CAPTION_START ? 20 : 30;
  const arrowDashFlow = ((frame % flowPeriod) / flowPeriod) * 20;

  // 5-BET 마무리 펄스 (510 이후)
  const finalPulses = COLUMNS.map((_, i) => {
    if (i !== 2 || frame < FINAL_CAPTION_START) return 1;
    return 1 + Math.sin(((frame - FINAL_CAPTION_START) * Math.PI * 2) / 30) * 0.015;
  });

  // 배경 글로우 (5-BET 등장 시점부터)
  const bgGlow = interpolate(frame, [PILE_STARTS[2], PILE_STARTS[2] + 60], [0, 0.1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 마무리 캡션
  const finalCaptionOp = interpolate(
    frame,
    [FINAL_CAPTION_START, FINAL_CAPTION_START + 30],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* 배경 빨간 글로우 (우상단) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background: `radial-gradient(circle at 90% 15%, rgba(255,59,59,${bgGlow}) 0%, transparent 55%)`,
        }}
      />

      <svg
        width={SCREEN_W}
        height={SCREEN_H}
        viewBox={`0 0 ${SCREEN_W} ${SCREEN_H}`}
        style={{
          position: "absolute",
          left: -SAFE.x,
          top: -SAFE.y,
          overflow: "visible",
        }}
      >
        {/* 카메라 흔들림 적용 그룹 */}
        <g transform={`translate(${shake.x} ${shake.y})`}>
          {/* z-order 1: 칩 스택 */}
          {COLUMNS.map((c, i) => (
            <ChipColumn
              key={`chips-${i}`}
              spec={c}
              layer="chips"
              startFrame={PILE_STARTS[i]}
              textOpacity={0}
              numberDisplay={numberDisplays[i]}
              frame={frame}
              fps={fps}
              perChipDelay={CHIP_DELAYS[i]}
              emphasis={i === 2}
              active={isActive(i, frame)}
              finalPulse={finalPulses[i]}
            />
          ))}

          {/* 충격파 링 (각 컬럼 착지 시) */}
          {COLUMNS.map((c, i) => {
            const sw = shockwave(frame, chipsLandFrame(i));
            if (sw.opacity <= 0) return null;
            return (
              <circle
                key={`sw-${i}`}
                cx={c.centerX}
                cy={c.baseY}
                r={sw.r}
                fill="none"
                stroke={NUMBER_FILL}
                strokeWidth={4}
                opacity={sw.opacity}
              />
            );
          })}

          {/* z-order 2: 화살표 */}
          {ARROWS.map((a, i) => {
            const start = ARROW_STARTS[i];
            const drawProgress = interpolate(
              frame,
              [start, start + ARROW_DURATION],
              [0, 1],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeOut },
            );
            const flowing = drawProgress >= 1;
            return (
              <Arrow
                key={`arrow-${i}`}
                spec={a}
                drawProgress={drawProgress}
                dashFlow={arrowDashFlow}
                flowing={flowing}
              />
            );
          })}

          {/* z-order 3: 라벨 / 숫자 */}
          {COLUMNS.map((c, i) => {
            const tStart = chipsLandFrame(i);
            const op = interpolate(frame, [tStart, tStart + TEXT_FADE], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            return (
              <ChipColumn
                key={`text-${i}`}
                spec={c}
                layer="text"
                startFrame={PILE_STARTS[i]}
                textOpacity={op}
                numberDisplay={numberDisplays[i]}
                frame={frame}
                fps={fps}
                perChipDelay={CHIP_DELAYS[i]}
                emphasis={i === 2}
                active={isActive(i, frame)}
                finalPulse={finalPulses[i]}
              />
            );
          })}

        </g>
      </svg>
    </div>
  );
};
