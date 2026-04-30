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

interface LessonsBad3Data {
  lessons?: Lesson[];
}

// 단일 SVG 좌표계 = screen (1920×1080)
const SCREEN_W = 1920;
const SCREEN_H = 1080;
const SAFE_X = 80;
const SAFE_Y = 280;

// 색상 (반면교사 = 주황 톤)
const ORANGE = "#FF3B3B";
const NEUTRAL = "#FFFFFF";
const MUTED = "#888780";
const BG_BOX = "#1A1F28";

// 카드 레이아웃
const CARD_W = 520;
const CARD_H = 660;
const CARD_GAP = 80; // 60 → 80
const CARDS_TOTAL_W = CARD_W * 3 + CARD_GAP * 2; // 1720
const CARDS_START_X = (SCREEN_W - CARDS_TOTAL_W) / 2; // 100
const CARD_Y = 320;

const IMG_H = CARD_H / 2; // 330

// 카드 데이터
const CARDS = [
  {
    image: "trump/multiway-fail.png",
    num: "01",
    title: "멀티웨이에서 기어 변경",
    detail: "헤즈업 전략 그대로면 죽는다",
  },
  {
    image: "trump/no-brake.png",
    num: "02",
    title: "팟 컨트롤",
    detail: "매 핸드 최대 사이즈 = MANIAC",
  },
  {
    image: "trump/tilt-broken.png",
    num: "03",
    title: "틸트 인식",
    detail: "감정적 ≠ 전략적",
  },
];

// 활성 타이밍 (30fps, 780f 총 26s)
// 카드 i 활성 윈도우 (active level: 0~1 보간)
const ACTIVE_WINDOWS = [
  { fadeInStart: 0, fadeInEnd: 30, fadeOutStart: 240, fadeOutEnd: 270 },
  { fadeInStart: 240, fadeInEnd: 270, fadeOutStart: 480, fadeOutEnd: 510 },
  { fadeInStart: 480, fadeInEnd: 510, fadeOutStart: 780, fadeOutEnd: 810 },
];

// 카드 활성 시작 시점 (충격파 트리거)
const ACTIVE_TRIGGER = [30, 270, 510];

export const LessonsBad3: React.FC<VisualProps<LessonsBad3Data>> = () => {
  const frame = useCurrentFrame();

  const easeOut = Easing.out(Easing.cubic);

  // 초기 페이드인 (모든 카드)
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

  // 활성 순서 정렬 (가장 활성인 카드를 마지막에 = 최상단)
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
            <clipPath key={`clip-${i}`} id={`bad-card-img-clip-${i}`}>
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
          const activeLevel = activeLevels[i]; // 0~1
          const cardX = CARDS_START_X + i * (CARD_W + CARD_GAP);
          const cardCx = cardX + CARD_W / 2;
          const cardCy = CARD_Y + CARD_H / 2;

          // 활성 시 효과
          const scale = 1 + 0.15 * activeLevel;
          const slideY = -20 * activeLevel;
          const opacity = entryOp * (0.5 + 0.5 * activeLevel);
          const glowBlur = 8 + 24 * activeLevel;
          const borderWidth = 3 + 2 * activeLevel;

          // 활성 시 숫자 펄스 (drop-shadow blur 16↔32, 주기 60)
          const numberPulseBlur =
            activeLevel > 0.5
              ? 16 + (Math.sin((frame * Math.PI * 2) / 60) * 0.5 + 0.5) * 16
              : 16;

          // 충격파 (활성 트리거 시점에서 60프레임)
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
                  stroke={ORANGE}
                  strokeWidth={4}
                  opacity={swOp}
                />
              ) : null}

              <g
                opacity={opacity}
                transform={`translate(${cardCx} ${cardCy + slideY}) scale(${scale}) translate(${-cardCx} ${-cardCy})`}
                style={{
                  filter: `drop-shadow(0 0 ${glowBlur}px rgba(255,59,59,${0.4 + 0.4 * activeLevel}))`,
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
                  stroke={ORANGE}
                  strokeWidth={borderWidth}
                />

                {/* 이미지 fallback */}
                <rect
                  x={cardX}
                  y={CARD_Y}
                  width={CARD_W}
                  height={IMG_H}
                  fill={BG_BOX}
                  clipPath={`url(#bad-card-img-clip-${i})`}
                />
                {/* 이미지 */}
                <image
                  href={staticFile(card.image)}
                  x={cardX}
                  y={CARD_Y}
                  width={CARD_W}
                  height={IMG_H}
                  clipPath={`url(#bad-card-img-clip-${i})`}
                  preserveAspectRatio="xMidYMid slice"
                />

                {/* 반면교사 라벨 */}
                <text
                  x={cardCx}
                  y={CARD_Y + IMG_H + 50}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize={32}
                  fontWeight={700}
                  fill={ORANGE}
                  letterSpacing="4"
                >
                  BAD
                </text>

                {/* 큰 숫자 (활성 시 펄스) */}
                <text
                  x={cardCx}
                  y={CARD_Y + IMG_H + 130}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize={96}
                  fontWeight={800}
                  fill={ORANGE}
                  letterSpacing="0.05em"
                  style={
                    activeLevel > 0.5
                      ? {
                          filter: `drop-shadow(0 0 ${numberPulseBlur}px rgba(255,59,59,0.85))`,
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
