import React from "react";
import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { stackDrop } from "../../utils/dynamics";
import type { VisualProps } from "./types";

interface StackTimelineData {
  // 무시
}

// 단일 SVG 좌표계 = screen (1920×1080)
const SCREEN_W = 1920;
const SCREEN_H = 1080;
const SAFE_X = 80;
const SAFE_Y = 280;

// 색상 (3톤)
const FILL = "#FF3B3B";
const NEUTRAL = "#FFFFFF";
const MUTED = "#888780";
const NEUTRAL_TEXT = "#B4B2A9";
const TRACK = "#4A4A4A";
const BG_BOX = "#1A1F28";

// === 시간축 ===
const TIMELINE_Y = 820;
const TIMELINE_X_MIN = 240;
const TIMELINE_X_MAX = 1720;
const YEAR_LABEL_Y = 860;

// === 칩탑 ===
const CHIP_W = 100;
const CHIP_H = 16;
const CHIP_PER = 16;
const PILE_BASE_Y = 800;

// 1기 초반 (딥스택) — 좌측 마진 확보 위해 480
const PILE1_CX = 480;
const PILE1_COUNT = 20;
const PILE1_TOP_Y = PILE_BASE_Y - PILE1_COUNT * CHIP_PER; // 480

// 1기 후반 (숏스택)
const PILE2_CX = 960;
const PILE2_COUNT = 8;
const PILE2_TOP_Y = PILE_BASE_Y - PILE2_COUNT * CHIP_PER; // 672

// 2기 (딥스택+α)
const PILE3_CX = 1480;
const PILE3_COUNT = 22;
const PILE3_TOP_Y = PILE_BASE_Y - PILE3_COUNT * CHIP_PER; // 448

// === 화살표 좌표 ===
const ARROW1_FROM = { x: 520, y: 600 };
const ARROW1_TO = { x: 900, y: 720 };
const ARROW2_FROM = { x: 1020, y: 720 };
const ARROW2_TO = { x: 1420, y: 520 };

// === 스테이지 타이밍 (30fps, 1170f 총 39s) ===
// S1 0~120, S2 120~300, S3 300~480, S4 480~660, S5 660~1170
const TIMELINE_DRAW_END = 80;

const PILE1_CHIP_START = 120;
const PILE1_CHIP_DELAY = 5;
const PILE1_LABEL_START = 240;

const ARROW1_START = 300;
const ARROW1_END = 345;
const PILE2_CHIP_START = 345;
const PILE2_CHIP_DELAY = 5;
const PILE2_LABEL_START = 410;
const PILE2_CAPTION_START = 440;

const ARROW2_START = 480;
const ARROW2_END = 525;
const PILE3_CHIP_START = 525;
const PILE3_CHIP_DELAY = 5;
const PILE3_LABEL_START = 600;
const PILE3_CAPTION_START = 640;

const PILE3_GLOW_START = 660;

export const StackTimeline: React.FC<VisualProps<StackTimelineData>> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const easeOut = Easing.out(Easing.cubic);

  // 시간축 그리기
  const timelineProgress = interpolate(frame, [0, TIMELINE_DRAW_END], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOut,
  });
  const timelineX2 =
    TIMELINE_X_MIN +
    (TIMELINE_X_MAX - TIMELINE_X_MIN) * timelineProgress;
  const yearLabelOp = interpolate(
    frame,
    [TIMELINE_DRAW_END, TIMELINE_DRAW_END + 30],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  // 라벨 페이드인
  const pile1LabelOp = interpolate(
    frame,
    [PILE1_LABEL_START, PILE1_LABEL_START + 30],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const pile2LabelOp = interpolate(
    frame,
    [PILE2_LABEL_START, PILE2_LABEL_START + 30],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const pile2CaptionOp = interpolate(
    frame,
    [PILE2_CAPTION_START, PILE2_CAPTION_START + 30],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const pile3LabelOp = interpolate(
    frame,
    [PILE3_LABEL_START, PILE3_LABEL_START + 30],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const pile3CaptionOp = interpolate(
    frame,
    [PILE3_CAPTION_START, PILE3_CAPTION_START + 30],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  // 1기 후반 위기감 펄스
  const pile2Pulse =
    frame >= PILE2_LABEL_START
      ? 0.85 + 0.15 * Math.cos(((frame - PILE2_LABEL_START) * Math.PI * 2) / 30)
      : 1;

  // 2기 강조 펄스 글로우
  const pile3Glow =
    frame >= PILE3_GLOW_START
      ? 16 +
        (Math.sin(((frame - PILE3_GLOW_START) * Math.PI * 2) / 60) * 0.5 +
          0.5) * 24
      : 0;

  // 화살표 진행
  const arrow1Progress = interpolate(frame, [ARROW1_START, ARROW1_END], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOut,
  });
  const arrow2Progress = interpolate(frame, [ARROW2_START, ARROW2_END], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOut,
  });
  const dashFlow = ((frame % 30) / 30) * 20;

  return (
    <div style={{ width: "100%", height: "100%", position: "relative" }}>
      <svg
        width={SCREEN_W}
        height={SCREEN_H}
        viewBox={`0 0 ${SCREEN_W} ${SCREEN_H}`}
        style={{
          position: "absolute",
          left: -SAFE_X,
          top: -SAFE_Y,
          overflow: "visible",
        }}
      >
        {/* === 시간축 === */}
        <line
          x1={TIMELINE_X_MIN}
          y1={TIMELINE_Y}
          x2={timelineX2}
          y2={TIMELINE_Y}
          stroke={TRACK}
          strokeWidth={2}
          strokeLinecap="round"
        />
        {/* 좌측 끝 라벨 2017 */}
        <text
          x={TIMELINE_X_MIN}
          y={YEAR_LABEL_Y}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={44}
          fontWeight={500}
          fill={NEUTRAL_TEXT}
          opacity={yearLabelOp}
        >
          2017
        </text>
        {/* 우측 끝 라벨 2025+ */}
        <text
          x={TIMELINE_X_MAX}
          y={YEAR_LABEL_Y}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={44}
          fontWeight={500}
          fill={NEUTRAL_TEXT}
          opacity={yearLabelOp}
        >
          2025+
        </text>
        {/* 연도 마커 점 3개 */}
        <circle
          cx={PILE1_CX}
          cy={TIMELINE_Y}
          r={6}
          fill={FILL}
          opacity={yearLabelOp}
        />
        <circle
          cx={PILE2_CX}
          cy={TIMELINE_Y}
          r={6}
          fill={MUTED}
          opacity={yearLabelOp}
        />
        <circle
          cx={PILE3_CX}
          cy={TIMELINE_Y}
          r={6}
          fill={FILL}
          opacity={yearLabelOp}
        />

        {/* === 1기 초반 칩탑 (딥, 빨강) === */}
        <ChipPile
          cx={PILE1_CX}
          baseY={PILE_BASE_Y}
          chipCount={PILE1_COUNT}
          chipW={CHIP_W}
          chipH={CHIP_H}
          chipPer={CHIP_PER}
          color={FILL}
          startFrame={PILE1_CHIP_START}
          delay={PILE1_CHIP_DELAY}
          frame={frame}
          fps={fps}
        />
        {/* 1기 초반 라벨 (칩탑 top y=480 위 +100px) */}
        <g opacity={pile1LabelOp}>
          <text
            x={PILE1_CX}
            y={380}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={36}
            fontWeight={700}
            fill={NEUTRAL}
          >
            1기 초반
          </text>
          <text
            x={PILE1_CX}
            y={430}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={44}
            fontWeight={700}
            fill={FILL}
          >
            딥스택
          </text>
        </g>
        {/* 1기 초반 캡션 (칩탑 좌측 옆) */}
        <text
          x={420}
          y={640}
          textAnchor="end"
          dominantBaseline="middle"
          fontSize={36}
          fontWeight={700}
          fill={FILL}
          opacity={interpolate(
            frame,
            [PILE1_LABEL_START + 30, PILE1_LABEL_START + 60],
            [0, 1],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
          )}
        >
          마음껏 LAG
        </text>

        {/* === 화살표 1→2 === */}
        {arrow1Progress > 0.001 ? (
          <ArrowDashed
            from={ARROW1_FROM}
            to={ARROW1_TO}
            progress={arrow1Progress}
            dashFlow={dashFlow}
          />
        ) : null}

        {/* === 1기 후반 칩탑 (숏, 회색) === */}
        <g opacity={pile2Pulse}>
          <ChipPile
            cx={PILE2_CX}
            baseY={PILE_BASE_Y}
            chipCount={PILE2_COUNT}
            chipW={CHIP_W}
            chipH={CHIP_H}
            chipPer={CHIP_PER}
            color={MUTED}
            startFrame={PILE2_CHIP_START}
            delay={PILE2_CHIP_DELAY}
            frame={frame}
            fps={fps}
          />
        </g>
        {/* 1기 후반 라벨 (칩탑 top y=672 위 +100px) */}
        <g opacity={pile2LabelOp}>
          <text
            x={PILE2_CX}
            y={572}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={36}
            fontWeight={700}
            fill={NEUTRAL}
          >
            1기 후반
          </text>
          <text
            x={PILE2_CX}
            y={622}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={44}
            fontWeight={700}
            fill={MUTED}
          >
            숏스택
          </text>
        </g>
        {/* 1기 후반 캡션 (칩탑 우측 가까이, 숏스택 색) */}
        <text
          x={1040}
          y={740}
          textAnchor="start"
          dominantBaseline="middle"
          fontSize={36}
          fontWeight={700}
          fill={MUTED}
          opacity={pile2CaptionOp}
        >
          올인 빈도 ↑
        </text>

        {/* === 화살표 2→3 === */}
        {arrow2Progress > 0.001 ? (
          <ArrowDashed
            from={ARROW2_FROM}
            to={ARROW2_TO}
            progress={arrow2Progress}
            dashFlow={dashFlow}
          />
        ) : null}

        {/* === 2기 칩탑 (딥+α, 빨강) === */}
        <g
          style={
            frame >= PILE3_GLOW_START
              ? {
                  filter: `drop-shadow(0 0 ${pile3Glow}px rgba(255,59,59,0.85))`,
                }
              : undefined
          }
        >
          <ChipPile
            cx={PILE3_CX}
            baseY={PILE_BASE_Y}
            chipCount={PILE3_COUNT}
            chipW={CHIP_W}
            chipH={CHIP_H}
            chipPer={CHIP_PER}
            color={FILL}
            startFrame={PILE3_CHIP_START}
            delay={PILE3_CHIP_DELAY}
            frame={frame}
            fps={fps}
          />
        </g>
        {/* 2기 라벨 (칩탑 top y=448 위 +100px) */}
        <g opacity={pile3LabelOp}>
          <text
            x={PILE3_CX}
            y={348}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={36}
            fontWeight={700}
            fill={NEUTRAL}
          >
            2기
          </text>
          <text
            x={PILE3_CX}
            y={398}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={44}
            fontWeight={700}
            fill={FILL}
          >
            딥스택+α
          </text>
        </g>
        {/* 2기 캡션 (칩탑 우측 가까이, 2기 색) */}
        <text
          x={1540}
          y={560}
          textAnchor="start"
          dominantBaseline="middle"
          fontSize={36}
          fontWeight={700}
          fill={FILL}
          opacity={pile3CaptionOp}
        >
          + 1기 경험치
        </text>

      </svg>
    </div>
  );
};

// ───── 칩탑 ─────
const ChipPile: React.FC<{
  cx: number;
  baseY: number;
  chipCount: number;
  chipW: number;
  chipH: number;
  chipPer: number;
  color: string;
  startFrame: number;
  delay: number;
  frame: number;
  fps: number;
}> = ({ cx, baseY, chipCount, chipW, chipH, chipPer, color, startFrame, delay, frame, fps }) => {
  return (
    <g>
      {Array.from({ length: chipCount }).map((_, i) => {
        const cy = baseY - chipH / 2 - i * chipPer;
        const drop = stackDrop(frame, startFrame, i, fps);
        const localFrame = frame - startFrame - i * delay;
        const dropOpacity = localFrame < 0 ? 0 : drop.opacity;
        return (
          <ellipse
            key={i}
            cx={cx}
            cy={cy + drop.y * 0.3}
            rx={chipW / 2}
            ry={chipH / 2}
            fill={color}
            stroke={color === FILL ? "#FF6B6B" : "#A8A6A0"}
            strokeWidth={1.4}
            opacity={dropOpacity}
          />
        );
      })}
    </g>
  );
};

// ───── 점선 흐름 화살표 ─────
const ArrowDashed: React.FC<{
  from: { x: number; y: number };
  to: { x: number; y: number };
  progress: number;
  dashFlow: number;
}> = ({ from, to, progress, dashFlow }) => {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy);
  const ux = dx / len;
  const uy = dy / len;
  const tipX = to.x;
  const tipY = to.y;
  const curX = from.x + (tipX - from.x) * progress;
  const curY = from.y + (tipY - from.y) * progress;
  const HEAD_LEN = 24;
  const HEAD_W = 16;
  const hbx = tipX - ux * HEAD_LEN;
  const hby = tipY - uy * HEAD_LEN;
  const px = -uy;
  const py = ux;
  const head = [
    `${tipX},${tipY}`,
    `${hbx + (px * HEAD_W) / 2},${hby + (py * HEAD_W) / 2}`,
    `${hbx - (px * HEAD_W) / 2},${hby - (py * HEAD_W) / 2}`,
  ].join(" ");

  return (
    <g style={{ filter: "drop-shadow(0 0 8px rgba(255,59,59,0.6))" }}>
      <line
        x1={from.x}
        y1={from.y}
        x2={curX}
        y2={curY}
        stroke={FILL}
        strokeWidth={4}
        strokeLinecap="round"
        strokeDasharray="12 8"
        strokeDashoffset={dashFlow}
      />
      {progress > 0.92 ? <polygon points={head} fill={FILL} /> : null}
    </g>
  );
};
