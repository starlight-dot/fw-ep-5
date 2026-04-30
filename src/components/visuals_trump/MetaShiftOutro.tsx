import React from "react";
import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { VisualProps } from "./types";

interface MetaShiftOutroData {
  // 무시
}

const SCREEN_W = 1920;
const SCREEN_H = 1080;
const SAFE_X = 80;
const SAFE_Y = 280;

// 색상
const FILL = "#FF3B3B";
const NEUTRAL = "#FFFFFF";
const MUTED = "#888780";

// 좌우 영역
const LEFT_CX = 540;
const RIGHT_CX = 1380;
const CHIP_Y = 660;
const CHIP_FONT = 80;

// 좌측/우측 칩 위치
const LEFT_CHIPS_X = [420, 500, 580, 660];
const RIGHT_CHIPS_X = [1260, 1340, 1420, 1500];

// 우측 칩 사라짐 트리거
const DISAPPEAR_TRIGGERS = [240, 300, 360, 420];
const DISAPPEAR_DURATION = 30;
const ALL_GONE_FRAME = 450; // 마지막 칩 사라진 후 (420+30)

// 좌측 칩 refill 사이클 (각 칩마다 staggered)
const REFILL_PERIOD = 60;
const REFILL_STAGGER = 15;

// 스테이지 (30fps, 660f 총 22s)
const TITLE_END = 120;
const SIDES_START = 120;
const SIDES_END = 240;
const HUGE_X_START = ALL_GONE_FRAME; // 우측 칩 다 사라진 직후
const BOTTOM_MSG_START = 600;

export const MetaShiftOutro: React.FC<VisualProps<MetaShiftOutroData>> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const easeOut = Easing.out(Easing.cubic);

  const titleOp = interpolate(frame, [0, 60], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOut,
  });
  const sidesOp = interpolate(frame, [SIDES_START, SIDES_END], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOut,
  });
  const neqOp = interpolate(frame, [SIDES_END, SIDES_END + 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOut,
  });

  const titleGlow =
    frame >= 60
      ? 16 + (Math.sin(((frame - 60) * Math.PI * 2) / 60) * 0.5 + 0.5) * 16
      : 16;

  // 거대 "✗ 리바이 불가" — 우측 칩 영역 위로 덮음
  const hugeXSpring = spring({
    frame: frame - HUGE_X_START,
    fps,
    from: 0.5,
    to: 1,
    config: { damping: 8, mass: 0.5, stiffness: 200 },
  });
  const hugeXScale = interpolate(hugeXSpring, [0, 0.6, 1], [0.5, 1.2, 1]);
  const hugeXOpacity = interpolate(
    frame,
    [HUGE_X_START, HUGE_X_START + 30],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  const shakeLocal = frame - HUGE_X_START;
  const shakeX =
    shakeLocal >= 0 && shakeLocal < 12
      ? Math.sin(shakeLocal * 1.6) * 8 * (1 - shakeLocal / 12)
      : 0;

  const swActive = shakeLocal >= 0 && shakeLocal <= 60;
  const swT = swActive ? shakeLocal / 60 : 0;
  const swR = swT * 700;
  const swOp = swActive ? 0.8 * (1 - swT) : 0;

  // 하단 문구
  const bottomMsgOp = interpolate(
    frame,
    [BOTTOM_MSG_START, BOTTOM_MSG_START + 40],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeOut },
  );
  const bottomMsgY = interpolate(
    frame,
    [BOTTOM_MSG_START, BOTTOM_MSG_START + 40],
    [30, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeOut },
  );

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
        <g transform={`translate(${shakeX} 0)`}>
          {/* === 타이틀 === */}
          <text
            x={960}
            y={140}
            textAnchor="middle"
            dominantBaseline="hanging"
            fontSize={110}
            fontWeight={800}
            fill={NEUTRAL}
            opacity={titleOp}
            style={{
              filter: `drop-shadow(0 0 ${titleGlow}px rgba(255,59,59,0.6)) drop-shadow(0 0 18px rgba(255,255,255,0.35))`,
            }}
          >
            트럼프 = 역대급 빅스택 LAG
          </text>

          {/* === 좌측: 포커 === */}
          <g opacity={sidesOp}>
            <text
              x={LEFT_CX}
              y={380}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize={72}
              fontWeight={700}
              fill="#22C55E"
            >
              포커
            </text>

            {/* 좌측 🪙 칩 4개 (순차 사라짐 → 4개 refill 무한 반복) */}
            {LEFT_CHIPS_X.map((cx, i) => {
              const cycleLen = 150;
              const c = frame % cycleLen;
              const disappearStart = i * 30;
              const disappearEnd = disappearStart + 30;
              const refillStart = 120;
              const refillEnd = 150;
              let chipScale = 1;
              let chipOp = 1;
              if (c < disappearStart) {
                chipScale = 1;
                chipOp = 1;
              } else if (c < disappearEnd) {
                const t = (c - disappearStart) / 30;
                chipScale = 1 + 0.3 * t;
                chipOp = 1 - t;
              } else if (c < refillStart) {
                chipScale = 1;
                chipOp = 0;
              } else if (c < refillEnd) {
                const t = (c - refillStart) / 30;
                chipScale = 0.6 + 0.4 * t;
                chipOp = t;
              } else {
                chipScale = 1;
                chipOp = 1;
              }
              return (
                <text
                  key={`left-chip-${i}`}
                  x={cx}
                  y={CHIP_Y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize={CHIP_FONT * chipScale}
                  opacity={chipOp}
                >
                  🪙
                </text>
              );
            })}
          </g>

          {/* === 중앙 ≠ === */}
          <text
            x={960}
            y={CHIP_Y}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={100}
            fontWeight={800}
            fill={FILL}
            opacity={neqOp}
            style={{ filter: "drop-shadow(0 0 18px rgba(255,59,59,0.65))" }}
          >
            ≠
          </text>

          {/* === 우측: 세계 정치 === */}
          <g opacity={sidesOp}>
            <text
              x={RIGHT_CX}
              y={380}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize={72}
              fontWeight={700}
              fill={FILL}
            >
              세계 정치
            </text>

            {/* 우측 🪙 칩 4개 (시간차 사라짐) */}
            {RIGHT_CHIPS_X.map((cx, i) => {
              const trigger = DISAPPEAR_TRIGGERS[i];
              const local = frame - trigger;
              const inWindow = local >= 0 && local <= DISAPPEAR_DURATION;
              let chipScale = 1;
              let chipOp = 1;
              if (frame >= trigger) {
                const t = Math.min(1, local / DISAPPEAR_DURATION);
                chipScale = 1 + 0.3 * t;
                chipOp = 1 - t;
              }
              return (
                <g key={`right-chip-${i}`}>
                  <text
                    x={cx}
                    y={CHIP_Y}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontSize={CHIP_FONT * chipScale}
                    opacity={chipOp}
                  >
                    🪙
                  </text>
                  {/* 빨간 입자 8개 */}
                  {inWindow
                    ? Array.from({ length: 8 }).map((_, k) => {
                        const angle = (k / 8) * Math.PI * 2;
                        const t = local / DISAPPEAR_DURATION;
                        const dist = t * 70;
                        const px = cx + Math.cos(angle) * dist;
                        const py = CHIP_Y + Math.sin(angle) * dist;
                        return (
                          <circle
                            key={`p-${i}-${k}`}
                            cx={px}
                            cy={py}
                            r={4 - t * 2}
                            fill={FILL}
                            opacity={1 - t}
                          />
                        );
                      })
                    : null}
                </g>
              );
            })}
          </g>

          {/* === 거대 충격파 === */}
          {swOp > 0 ? (
            <circle
              cx={RIGHT_CX}
              cy={CHIP_Y}
              r={swR}
              fill="none"
              stroke={FILL}
              strokeWidth={6}
              opacity={swOp}
            />
          ) : null}

          {/* === "✓ 리바이 가능" — 좌측 칩 영역 위로 (✗와 동일 타이밍) === */}
          {hugeXOpacity > 0.001 ? (
            <text
              x={LEFT_CX}
              y={CHIP_Y}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize={96}
              fontWeight={800}
              fill="#22C55E"
              opacity={hugeXOpacity}
              transform={`translate(${LEFT_CX} ${CHIP_Y}) scale(${hugeXScale}) translate(${-LEFT_CX} ${-CHIP_Y})`}
              style={{
                filter:
                  "drop-shadow(0 0 32px rgba(34,197,94,0.9)) drop-shadow(0 0 16px rgba(34,197,94,0.7))",
              }}
            >
              ✓ 리바이 가능
            </text>
          ) : null}

          {/* === "✗ 리바이 불가" — 우측 칩 영역 위로 === */}
          {hugeXOpacity > 0.001 ? (
            <text
              x={RIGHT_CX}
              y={CHIP_Y}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize={96}
              fontWeight={800}
              fill={FILL}
              opacity={hugeXOpacity}
              transform={`translate(${RIGHT_CX} ${CHIP_Y}) scale(${hugeXScale}) translate(${-RIGHT_CX} ${-CHIP_Y})`}
              style={{
                filter:
                  "drop-shadow(0 0 32px rgba(255,59,59,0.9)) drop-shadow(0 0 16px rgba(255,59,59,0.7))",
              }}
            >
              ✗ 리바이 불가
            </text>
          ) : null}

          {/* === 하단 문구 === */}
          {bottomMsgOp > 0.001 ? (
            <text
              x={960}
              y={920 + bottomMsgY}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize={64}
              fontWeight={700}
              fill="#FFD23F"
              opacity={bottomMsgOp}
              style={{
                filter:
                  "drop-shadow(0 0 24px rgba(255,210,63,0.65)) drop-shadow(0 0 14px rgba(255,210,63,0.45))",
              }}
            >
              그 테이블에 앉은 건 트럼프만이 아니다
            </text>
          ) : null}
        </g>
      </svg>
    </div>
  );
};
