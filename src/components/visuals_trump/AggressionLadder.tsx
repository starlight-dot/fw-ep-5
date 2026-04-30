import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import {
  VISUAL_AREA,
  colors,
  getAccent,
  glowDropShadow,
  motion,
  typography,
} from "../../design/tokens";
import { pulse, stackDrop } from "../../utils/dynamics";
import type { VisualProps } from "./types";

interface Step {
  action?: string;
}

interface AggressionLadderData {
  steps?: Step[];
  bettingLabels?: string[];
}

const PILE_CHIPS = [5, 12, 22];
const SVG_W = VISUAL_AREA.width; // 1760
const SVG_H = VISUAL_AREA.height; // 740

const CHIP_RX = 60;
const CHIP_RY = 9;
const CHIP_GAP = 3;
const CHIP_PER = CHIP_RY * 2 + CHIP_GAP; // 21px per chip

// 칩탑 위치 (visual area 좌표계)
// 1단: 좌측, 가장 낮음. 2단: 중앙. 3단: 우측, 가장 높음.
// 22 칩 × 21 = 462. 3단 baseline 이 462 보다 충분히 아래여야 함.
const PILE_POSITIONS = [
  { cx: 480, baselineY: SVG_H - 80 }, // 1단 baseline 660
  { cx: 880, baselineY: SVG_H - 200 }, // 2단 baseline 540
  { cx: 1280, baselineY: SVG_H - 100 - 5 * CHIP_PER }, // 3단 baseline 535 — but actually need higher
];

// 재계산: 3단 baseline 을 22 chips 가 들어올 만큼 충분히 아래로
// 3단 chip stack height = 22 * 21 = 462. baseline 에서 462 위까지 사용
// 라벨도 위로 +90px 더 필요 (label + betting label)
// 따라서 baseline = 462 + 90 + 30(여유) = 582 가 최저값. 즉 baseline < SVG_H - 582 = 158 이면 위쪽이 잘림. baseline > 582 이어야.
// 3단 baseline = 580 (chips top = 580 - 462 = 118, label = 88, betting = 18 — 모두 양수 OK)
PILE_POSITIONS[2].baselineY = 600;

const STAGGER_FRAMES = [0, 20, 45]; // 1단(0~), 2단(20~), 3단(45~)

function extractPercent(action: string): string {
  const match = action.match(/(\d+%)/);
  return match ? match[1] : action;
}

export const AggressionLadder: React.FC<VisualProps<AggressionLadderData>> = ({
  visualData,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const steps = visualData?.steps ?? [];
  const bettingLabels = visualData?.bettingLabels ?? [];

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <svg
        viewBox={`0 0 ${SVG_W} ${SVG_H}`}
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMid meet"
      >
        {PILE_POSITIONS.map((pos, i) => {
          const isFinal = i === PILE_POSITIONS.length - 1;
          const startFrame = STAGGER_FRAMES[i];
          const percent = steps[i]?.action ? extractPercent(steps[i].action!) : "";
          const betting = bettingLabels[i] ?? "";

          return (
            <g key={i}>
              <ChipPile
                cx={pos.cx}
                baselineY={pos.baselineY}
                chips={PILE_CHIPS[i]}
                stage={i}
                isFinal={isFinal}
                startFrame={startFrame}
                fps={fps}
                frame={frame}
              />
              <Label
                cx={pos.cx}
                baselineY={pos.baselineY}
                chips={PILE_CHIPS[i]}
                percent={percent}
                betting={betting}
                isFinal={isFinal}
                startFrame={startFrame + PILE_CHIPS[i] * 3 + 5}
                frame={frame}
              />
              {i < PILE_POSITIONS.length - 1 && (
                <Arrow
                  fromPos={pos}
                  toPos={PILE_POSITIONS[i + 1]}
                  fromChips={PILE_CHIPS[i]}
                  toChips={PILE_CHIPS[i + 1]}
                  startFrame={STAGGER_FRAMES[i + 1] - 5}
                  frame={frame}
                />
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
};

const ChipPile: React.FC<{
  cx: number;
  baselineY: number;
  chips: number;
  stage: number;
  isFinal: boolean;
  startFrame: number;
  fps: number;
  frame: number;
}> = ({ cx, baselineY, chips, stage, isFinal, startFrame, fps, frame }) => {
  const trump = getAccent("trump");
  // 단계별 색
  const baseColor =
    stage === 0 ? trump.base : stage === 1 ? trump.base : trump.light;
  const lightColor = trump.light;
  const opacityShift = stage === 0 ? 0.55 : stage === 1 ? 0.85 : 1;

  // 마지막 단계 글로우 + 펄스
  const glowFadeIn = isFinal
    ? interpolate(
        frame,
        [startFrame + chips * 3, startFrame + chips * 3 + 16],
        [0, 1],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
      )
    : 0;
  const glowPulse = pulse(frame, startFrame + chips * 3 + 16, 0.2);
  const glowI = isFinal ? glowFadeIn * glowPulse : 0;

  return (
    <g style={isFinal ? { filter: glowDropShadow("trump", glowI) } : undefined}>
      {Array.from({ length: chips }).map((_, i) => {
        const cy = baselineY - i * CHIP_PER - CHIP_RY;
        const drop = stackDrop(frame, startFrame, i, fps);
        return (
          <g key={i} transform={`translate(0 ${drop.y})`}>
            <ellipse
              cx={cx}
              cy={cy}
              rx={CHIP_RX}
              ry={CHIP_RY}
              fill={baseColor}
              stroke={lightColor}
              strokeWidth={2}
              opacity={drop.opacity * opacityShift}
            />
            <ellipse
              cx={cx}
              cy={cy - 2}
              rx={CHIP_RX - 8}
              ry={CHIP_RY - 4}
              fill={lightColor}
              opacity={drop.opacity * 0.4}
            />
          </g>
        );
      })}
    </g>
  );
};

const Label: React.FC<{
  cx: number;
  baselineY: number;
  chips: number;
  percent: string;
  betting: string;
  isFinal: boolean;
  startFrame: number;
  frame: number;
}> = ({ cx, baselineY, chips, percent, betting, isFinal, startFrame, frame }) => {
  const opacity = interpolate(
    frame,
    [startFrame, startFrame + motion.duration.enter],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const trump = getAccent("trump");
  const topY = baselineY - chips * CHIP_PER - 30;
  const bettingY = topY - 70;

  return (
    <g opacity={opacity}>
      <text
        x={cx}
        y={bettingY}
        textAnchor="middle"
        fill={isFinal ? trump.base : colors.text.muted}
        fontSize={typography.size.caption}
        fontWeight={typography.weight.semibold}
        letterSpacing="0.1em"
        style={{ textTransform: "uppercase" }}
      >
        {betting}
      </text>
      <text
        x={cx}
        y={topY}
        textAnchor="middle"
        fill={trump.base}
        fontSize={typography.size.h1}
        fontWeight={typography.weight.extrabold}
        letterSpacing="-0.02em"
      >
        {percent}
      </text>
    </g>
  );
};

const Arrow: React.FC<{
  fromPos: { cx: number; baselineY: number };
  toPos: { cx: number; baselineY: number };
  fromChips: number;
  toChips: number;
  startFrame: number;
  frame: number;
}> = ({ fromPos, toPos, fromChips, toChips, startFrame, frame }) => {
  const trump = getAccent("trump");
  const fromTopY = fromPos.baselineY - fromChips * CHIP_PER;
  const toTopY = toPos.baselineY - toChips * CHIP_PER;

  const fromX = fromPos.cx + 80;
  const fromY = (fromPos.baselineY + fromTopY) / 2;
  const toX = toPos.cx - 80;
  const toY = (toPos.baselineY + toTopY) / 2;
  const midX = (fromX + toX) / 2;
  const midY = Math.min(fromTopY, toTopY) - 50;

  // 화살표 stroke-dasharray 로 그려지는 효과
  const drawProgress = interpolate(
    frame,
    [startFrame, startFrame + 12],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const opacity = interpolate(frame, [startFrame, startFrame + 6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 점선 길이 추정
  const totalLen = Math.hypot(toX - fromX, toY - fromY) + 60;

  return (
    <g opacity={opacity}>
      <path
        d={`M ${fromX} ${fromY} Q ${midX} ${midY} ${toX} ${toY}`}
        stroke={trump.base}
        strokeWidth={3}
        fill="none"
        strokeLinecap="round"
        strokeDasharray={`${totalLen}`}
        strokeDashoffset={totalLen * (1 - drawProgress)}
      />
      <polygon
        points={`${toX},${toY} ${toX - 14},${toY - 8} ${toX - 14},${toY + 8}`}
        fill={trump.base}
        opacity={drawProgress}
      />
    </g>
  );
};
