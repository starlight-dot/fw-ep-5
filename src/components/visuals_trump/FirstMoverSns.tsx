import React from "react";
import {
  Easing,
  interpolate,
  useCurrentFrame,
} from "remotion";
import type { VisualProps } from "./types";

interface FirstMoverSnsData {
  weapon?: string;
  effects?: string[];
  principle?: string;
}

// 단일 SVG 좌표계 = screen (1920×1080)
const SCREEN_W = 1920;
const SCREEN_H = 1080;
const SAFE_X = 80;
const SAFE_Y = 280;

// 색상
const FILL = "#FF3B3B";
const NEUTRAL = "#FFFFFF";
const NEUTRAL_TEXT = "#B4B2A9";
const BG_BOX = "#1A1F28";
const CARD_BG = "#0C0F14";

// === SNS 박스 ===
const BOX_CX = 960;
const BOX_Y = 480;
const BOX_W = 1100;
const BOX_H = 380;
const BOX_X = BOX_CX - BOX_W / 2;

// === 카드 ===
const CARD_W = 980;
const CARD_H = 70;
const CARD_OFF_Y = 900; // 박스 밖 시작 위치
const CARD_FINAL_Y = [600, 690, 780]; // index 0(맨 위, 오래됨) → index 2(맨 아래, 최신)

// === 충격파 ===
const SHOCKWAVE_TRIGGERS = [60, 150, 240];
const SHOCKWAVE_DURATION = 30;
const SHOCKWAVE_MAX_R = 600;

// === 노드 (각 다른 색, 시간차 등장) ===
const NODES = [
  { x: 140, y: 520, label: "시장", anchor: "start" as const, color: "#FFD23F", appearStart: 60 },
  { x: 1780, y: 520, label: "상대국", anchor: "end" as const, color: "#FF3B3B", appearStart: 150 },
  { x: 140, y: 800, label: "언론", anchor: "start" as const, color: "#4A90E2", appearStart: 240 },
  { x: 1780, y: 800, label: "정치권", anchor: "end" as const, color: "#22C55E", appearStart: 330 },
];

// 카드 메시지
const CARD_MESSAGES = [
  "관세 25% 매기겠다",
  "그린란드를 사겠다",
  "나토 분담금 올려라",
];

export const FirstMoverSns: React.FC<VisualProps<FirstMoverSnsData>> = () => {
  const frame = useCurrentFrame();

  const easeOut = Easing.out(Easing.cubic);

  // 박스 등장 (0~30)
  const boxOpacity = interpolate(frame, [0, 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOut,
  });

  // 박스 미세 진동 (각 카드 등장 트리거에서 8f)
  let boxShake = 0;
  for (const t of SHOCKWAVE_TRIGGERS) {
    const local = frame - t;
    if (local >= 0 && local < 8) {
      const decay = 1 - local / 8;
      boxShake += Math.sin(local * 1.9) * 3 * decay;
    }
  }

  // 카드 1 (맨 처음, 새 카드가 등장할 때마다 위로 올라감)
  // 60→90: 진입(900→780), 150→180: 780→690, 240→270: 690→600
  const card1Y = interpolate(
    frame,
    [60, 90, 150, 180, 240, 270],
    [CARD_OFF_Y, CARD_FINAL_Y[2], CARD_FINAL_Y[2], CARD_FINAL_Y[1], CARD_FINAL_Y[1], CARD_FINAL_Y[0]],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeOut },
  );
  const card1Op = interpolate(frame, [60, 90], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 카드 2 (두 번째)
  // 150→180: 진입(900→780), 240→270: 780→690
  const card2Y = interpolate(
    frame,
    [150, 180, 240, 270],
    [CARD_OFF_Y, CARD_FINAL_Y[2], CARD_FINAL_Y[2], CARD_FINAL_Y[1]],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeOut },
  );
  const card2Op = interpolate(frame, [150, 180], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 카드 3 (맨 마지막, 최신, 맨 아래에서 정지)
  // 240→270: 진입(900→780)
  const card3Y = interpolate(
    frame,
    [240, 270],
    [CARD_OFF_Y, CARD_FINAL_Y[2]],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeOut },
  );
  const card3Op = interpolate(frame, [240, 270], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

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
        {/* === 타이틀 === */}
        <text
          x={960}
          y={100}
          textAnchor="middle"
          dominantBaseline="hanging"
          fontSize={140}
          fontWeight={800}
          fill={NEUTRAL}
          style={{
            filter:
              "drop-shadow(0 0 28px rgba(255,255,255,0.4)) drop-shadow(0 0 14px rgba(255,59,59,0.5))",
          }}
        >
          SNS라는 무기
        </text>
        {/* === 부제 === */}
        <text
          x={960}
          y={280}
          textAnchor="middle"
          dominantBaseline="hanging"
          fontSize={60}
          fontWeight={500}
          fill={NEUTRAL_TEXT}
        >
          선공권을 주지 않는다
        </text>

        {/* === 충격파 (각 카드 등장 시 1개씩) === */}
        {SHOCKWAVE_TRIGGERS.map((t, i) => {
          const local = frame - t;
          if (local < 0 || local > SHOCKWAVE_DURATION) return null;
          const tNorm = local / SHOCKWAVE_DURATION;
          return (
            <circle
              key={`sw-${i}`}
              cx={BOX_CX}
              cy={BOX_Y + BOX_H / 2}
              r={tNorm * SHOCKWAVE_MAX_R}
              fill="none"
              stroke={FILL}
              strokeWidth={4}
              opacity={0.6 * (1 - tNorm)}
            />
          );
        })}

        {/* === 4 노드 (시간차 등장, 각각 다른 색) === */}
        {NODES.map((node, i) => {
          const op = interpolate(
            frame,
            [node.appearStart, node.appearStart + 30],
            [0, 1],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
          );
          if (op <= 0.001) return null;
          return (
            <text
              key={`node-${i}`}
              x={node.x}
              y={node.y}
              textAnchor={node.anchor}
              dominantBaseline="middle"
              fontSize={40}
              fontWeight={700}
              fill={node.color}
              opacity={op}
              letterSpacing="0.05em"
            >
              {node.label}
            </text>
          );
        })}

        {/* === SNS 박스 === */}
        <g
          opacity={boxOpacity}
          transform={`translate(${boxShake} 0)`}
          style={{
            filter: "drop-shadow(0 0 20px rgba(255,59,59,0.55))",
          }}
        >
          <rect
            x={BOX_X}
            y={BOX_Y}
            width={BOX_W}
            height={BOX_H}
            rx={16}
            fill={BG_BOX}
            stroke={FILL}
            strokeWidth={3}
          />
          {/* SNS 헤더 */}
          <text
            x={BOX_CX}
            y={510}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={36}
            fontWeight={700}
            fill={FILL}
            letterSpacing="8"
          >
            SNS
          </text>
          {/* 헤더 아래 가로 구분선 */}
          <line
            x1={460}
            y1={560}
            x2={1460}
            y2={560}
            stroke={FILL}
            strokeWidth={1}
            opacity={0.4}
          />

          {/* 카드 1 (맨 위, 오래됨) */}
          {card1Op > 0.001 ? (
            <MessageCard
              cy={card1Y}
              text={CARD_MESSAGES[0]}
              opacity={card1Op}
              isNewest={false}
            />
          ) : null}

          {/* 카드 2 (중간) */}
          {card2Op > 0.001 ? (
            <MessageCard
              cy={card2Y}
              text={CARD_MESSAGES[1]}
              opacity={card2Op}
              isNewest={card2Y >= CARD_FINAL_Y[2] - 1 && card2Y < CARD_FINAL_Y[1] - 1}
            />
          ) : null}

          {/* 카드 3 (맨 아래, 최신) */}
          {card3Op > 0.001 ? (
            <MessageCard
              cy={card3Y}
              text={CARD_MESSAGES[2]}
              opacity={card3Op}
              isNewest
            />
          ) : null}
        </g>

      </svg>
    </div>
  );
};

const MessageCard: React.FC<{
  cy: number;
  text: string;
  opacity: number;
  isNewest: boolean;
}> = ({ cy, text, opacity, isNewest }) => {
  const cardX = 960 - CARD_W / 2;
  const cardY = cy - CARD_H / 2;
  return (
    <g
      opacity={opacity}
      style={
        isNewest
          ? { filter: "drop-shadow(0 0 12px rgba(255,59,59,0.7))" }
          : undefined
      }
    >
      <rect
        x={cardX}
        y={cardY}
        width={CARD_W}
        height={CARD_H}
        rx={8}
        fill={CARD_BG}
      />
      {/* 좌측 빨간 보더 (border-left 4px) */}
      <rect
        x={cardX}
        y={cardY}
        width={4}
        height={CARD_H}
        rx={2}
        fill="#FF3B3B"
      />
      <text
        x={960}
        y={cy}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={40}
        fontWeight={700}
        fill={NEUTRAL}
      >
        {text}
      </text>
    </g>
  );
};
