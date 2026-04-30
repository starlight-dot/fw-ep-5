import React from "react";
import {
  Easing,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import type { VisualProps } from "./types";

interface Lesson {
  num?: number | string;
  title?: string;
  detail?: string;
}

interface LessonsGood3Data {
  lessons?: Lesson[];
}

// 단일 SVG 좌표계 = screen (1920×1080)
const SCREEN_W = 1920;
const SCREEN_H = 1080;
const SAFE_X = 80;
const SAFE_Y = 280;

// 색상 (배울 점 = 초록 톤)
const GREEN = "#22C55E";
const NEUTRAL = "#FFFFFF";
const MUTED = "#888780";
const BG_BOX = "#1A1F28";

// 카드 레이아웃
const CARD_W = 520;
const CARD_H = 660;
const CARD_GAP = 80;
const CARDS_TOTAL_W = CARD_W * 3 + CARD_GAP * 2; // 1720
const CARDS_START_X = (SCREEN_W - CARDS_TOTAL_W) / 2; // 100
const CARD_Y = 320;

const IMG_H = CARD_H / 2; // 330

// 카드 데이터
const CARDS = [
  {
    image: "trump/overbet.avif",
    num: "01",
    title: "오버벳의 위력",
    detail: "빅스택일 때 의사결정 파괴",
  },
  {
    image: "trump/table-image.webp",
    num: "02",
    title: "테이블 이미지",
    detail: "예측 불가 = 무기",
  },
  {
    image: "trump/anchoring.jpg",
    num: "03",
    title: "앵커링 활용",
    detail: "먼저 기준점 제시하는 자가 지배",
  },
];

// 활성 윈도우 (씬 16: 24초 = 720프레임, 카드별 240프레임 유지)
const ACTIVE_WINDOWS = [
  { fadeInStart: 0, fadeInEnd: 30, fadeOutStart: 240, fadeOutEnd: 290 },
  { fadeInStart: 240, fadeInEnd: 290, fadeOutStart: 480, fadeOutEnd: 530 },
  { fadeInStart: 480, fadeInEnd: 530, fadeOutStart: 720, fadeOutEnd: 770 },
];

// 활성 트리거 (충격파)
const ACTIVE_TRIGGER = [30, 290, 530];

export const LessonsGood3: React.FC<VisualProps<LessonsGood3Data>> = () => {
  const frame = useCurrentFrame();

  const easeOut = Easing.out(Easing.cubic);

  // 초기 페이드인
  const entryOp = interpolate(frame, [0, 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOut,
  });

  // 카드별 활성 레벨 (0~1)
  const activeLevels = ACTIVE_WINDOWS.map((w) =>
    interpolate(
      frame,
      [w.fadeInStart, w.fadeInEnd, w.fadeOutStart, w.fadeOutEnd],
      [0, 1, 1, 0],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
    ),
  );

  // 활성 순서 정렬 (가장 활성인 카드를 마지막에)
  const renderOrder = [0, 1, 2].sort((a, b) => activeLevels[a] - activeLevels[b]);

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
        <defs>
          {CARDS.map((_, i) => (
            <clipPath key={`clip-${i}`} id={`good-card-img-clip-${i}`}>
              <rect
                x={CARDS_START_X + i * (CARD_W + CARD_GAP)}
                y={CARD_Y}
                width={CARD_W}
                height={IMG_H}
                rx={16}
              />
            </clipPath>
          ))}
        </defs>

        {renderOrder.map((i) => {
          const card = CARDS[i];
          const activeLevel = activeLevels[i];
          const cardX = CARDS_START_X + i * (CARD_W + CARD_GAP);
          const cardCx = cardX + CARD_W / 2;
          const cardCy = CARD_Y + CARD_H / 2;

          const scale = 1 + 0.15 * activeLevel;
          const slideY = -20 * activeLevel;
          const opacity = entryOp * (0.5 + 0.5 * activeLevel);
          const glowBlur = 8 + 24 * activeLevel;
          const borderWidth = 3 + 2 * activeLevel;

          const numberPulseBlur =
            activeLevel > 0.5
              ? 16 + (Math.sin((frame * Math.PI * 2) / 60) * 0.5 + 0.5) * 16
              : 16;

          const trigger = ACTIVE_TRIGGER[i];
          const swLocal = frame - trigger;
          const swActive = swLocal >= 0 && swLocal <= 60;
          const swT = swActive ? swLocal / 60 : 0;
          const swR = swT * 600;
          const swOp = swActive ? 0.6 * (1 - swT) : 0;

          return (
            <g key={`card-${i}`}>
              {/* 충격파 */}
              {swOp > 0 ? (
                <circle
                  cx={cardCx}
                  cy={cardCy}
                  r={swR}
                  fill="none"
                  stroke={GREEN}
                  strokeWidth={4}
                  opacity={swOp}
                />
              ) : null}

              <g
                opacity={opacity}
                transform={`translate(${cardCx} ${cardCy + slideY}) scale(${scale}) translate(${-cardCx} ${-cardCy})`}
                style={{
                  filter: `drop-shadow(0 0 ${glowBlur}px rgba(34,197,94,${0.4 + 0.4 * activeLevel}))`,
                }}
              >
                {/* 카드 배경 */}
                <rect
                  x={cardX}
                  y={CARD_Y}
                  width={CARD_W}
                  height={CARD_H}
                  rx={16}
                  fill={BG_BOX}
                  stroke={GREEN}
                  strokeWidth={borderWidth}
                />

                {/* 이미지 fallback */}
                <rect
                  x={cardX}
                  y={CARD_Y}
                  width={CARD_W}
                  height={IMG_H}
                  fill={BG_BOX}
                  clipPath={`url(#good-card-img-clip-${i})`}
                />
                {/* 이미지 */}
                <image
                  href={staticFile(card.image)}
                  x={cardX}
                  y={CARD_Y}
                  width={CARD_W}
                  height={IMG_H}
                  clipPath={`url(#good-card-img-clip-${i})`}
                  preserveAspectRatio="xMidYMid slice"
                />

                {/* GOOD ✓ 라벨 */}
                <text
                  x={cardCx}
                  y={CARD_Y + IMG_H + 50}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize={32}
                  fontWeight={700}
                  fill={GREEN}
                  letterSpacing="4"
                >
                  GOOD ✓
                </text>

                {/* 큰 숫자 */}
                <text
                  x={cardCx}
                  y={CARD_Y + IMG_H + 130}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize={96}
                  fontWeight={800}
                  fill={GREEN}
                  letterSpacing="0.05em"
                  style={
                    activeLevel > 0.5
                      ? {
                          filter: `drop-shadow(0 0 ${numberPulseBlur}px rgba(34,197,94,0.85))`,
                        }
                      : undefined
                  }
                >
                  {card.num}
                </text>

                {/* 메인 라벨 */}
                <text
                  x={cardCx}
                  y={CARD_Y + IMG_H + 220}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize={44}
                  fontWeight={700}
                  fill={NEUTRAL}
                >
                  {card.title}
                </text>

                {/* 부라벨 */}
                <text
                  x={cardCx}
                  y={CARD_Y + IMG_H + 280}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize={28}
                  fontWeight={500}
                  fill={MUTED}
                >
                  {card.detail}
                </text>
              </g>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
