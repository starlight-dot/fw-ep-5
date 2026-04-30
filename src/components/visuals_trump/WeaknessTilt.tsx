import React from "react";
import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { VisualProps } from "./types";

interface TiltData {
  // 무시
  weaknessNum?: number;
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
const TRACK = "#4A4A4A";
const BG_BOX = "#1A1F28";

// === 스테이지 (30fps, 600f 총 20s) ===
const S1_END = 150;
const S2_END = 300;
const S3_END = 480;

// === 트리거 박스 ===
const TRIGGER_BOX_W = 280;
const TRIGGER_BOX_H = 100;
const TRIGGERS = [
  { x: 420, label: "무시", appearStart: 0 },
  { x: 820, label: "조롱", appearStart: 30 },
  { x: 1220, label: "배드빗", appearStart: 60 },
];
// 트리거 박스 (감정적 리레이즈 박스와 안 겹치게 위로)
// 박스 height 100, centerY 370 → top 320, bottom 420
const TRIGGER_S1_CY = 370;
const TRIGGER_S2_CY = 370;

// === 감정적 리레이즈 박스 ===
const MSG_BOX_CX = 960;
const MSG_BOX_CY = 720;
const MSG_BOX_W = 600;
const MSG_BOX_H = 120;

// === 틸트 미터 ===
const METER_CX = 960;
const METER_Y = 440;
const METER_W = 1100;
const METER_H = 60;
const METER_X = METER_CX - METER_W / 2; // 410
const MARKER_START_X = 410;
const MARKER_END_X = 1510;

// === LAG → MANIAC (게이지 아래로 통합) ===
const LAG_X = 700;
const ARROW_X = 960;
const MANIAC_X = 1220;
const TEXT_Y = 720;
const FINAL_CAPTION_Y = 860;

// === S2/S3 타이밍 ===
const TRANSITION_START = 150; // 박스 축소 시작
const TRANSITION_END = 200;
const ARROW_DRAW_START = 180;
const ARROW_DRAW_END = 240;
const MSG_BOX_START = 220;
const MARKER_START = 300;
const MARKER_END = 450;
const SHAKE_AT = 450;

// === S4 타이밍 ===
const LAG_TEXT_START = 480; // S3 완전 페이드아웃 후 시작
const ARROW_DRAW_S4_START = 540;
const ARROW_DRAW_S4_END = 570;
const MANIAC_PULSE_START = 570;
const FINAL_CAPTION_START = 570;
const SHAKE_S4_AT = 480; // S4 진입 카메라 흔들림

function fadeRange(
  frame: number,
  fIns: number,
  fIne: number,
  fOuts: number,
  fOute: number,
): number {
  return interpolate(
    frame,
    [fIns, fIne, fOuts, fOute],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
}

export const WeaknessTilt: React.FC<VisualProps<TiltData>> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const easeOut = Easing.out(Easing.cubic);

  // === 스테이지 가시성 ===
  // 트리거 박스: S1 등장 후 S2까지 유지, S2 끝에서 페이드아웃
  const triggerVisible = interpolate(
    frame,
    [-30, 0, S2_END - 30, S2_END],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  // 트리거 박스 위치/스케일 (S1 = S2 같은 위치, scale 유지)
  const triggerCY = TRIGGER_S1_CY;
  const triggerScale = 1;

  // S2 화살표 그리기
  const arrowProgress = interpolate(
    frame,
    [ARROW_DRAW_START, ARROW_DRAW_END],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeOut },
  );
  const s2ElementsOp = fadeRange(
    frame,
    ARROW_DRAW_START - 30,
    ARROW_DRAW_START,
    S2_END - 30,
    S2_END,
  );

  // 감정적 리레이즈 박스 spring
  const msgSpringV = spring({
    frame: frame - MSG_BOX_START,
    fps,
    config: { damping: 8, mass: 0.5, stiffness: 200 },
  });
  const msgScale = interpolate(msgSpringV, [0, 0.6, 1], [0.5, 1.1, 1]);
  const msgOp = interpolate(frame, [MSG_BOX_START, MSG_BOX_START + 15], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // 감정적 리레이즈 충격파 (트리거 박스 영역 안 침범하게 반지름 200으로 제한)
  const swLocal = frame - MSG_BOX_START;
  const swActive = swLocal >= 0 && swLocal <= 60;
  const swT = swActive ? swLocal / 60 : 0;
  const swR = swT * 200;
  const swOp = swActive ? 0.6 * (1 - swT) : 0;

  // S3 게이지 (300 등장 후 끝까지 유지)
  const meterVisible = interpolate(
    frame,
    [S2_END - 30, S2_END],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  // 마커 위치
  const markerProgress = interpolate(
    frame,
    [MARKER_START, MARKER_END],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeOut },
  );
  const markerX = interpolate(
    markerProgress,
    [0, 1],
    [MARKER_START_X, MARKER_END_X],
  );

  // 카메라 흔들림 (마커 도달 시점)
  const shakeLocal = frame - SHAKE_AT;
  const shakeX =
    shakeLocal >= 0 && shakeLocal < 8
      ? Math.sin(shakeLocal * 1.9) * 4 * (1 - shakeLocal / 8)
      : 0;

  // 마커 도달 후 펄스
  const markerPulse =
    frame >= SHAKE_AT
      ? 1 + Math.sin(((frame - SHAKE_AT) * Math.PI * 2) / 30) * 0.2
      : 1;

  // S4 LAG/MANIAC (480~510 페이드인, 480 이전엔 0)
  const s4Op = interpolate(
    frame,
    [LAG_TEXT_START, LAG_TEXT_START + 30],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  // S4 진입 카메라 흔들림 (12프레임)
  const s4ShakeLocal = frame - SHAKE_S4_AT;
  const s4ShakeX =
    s4ShakeLocal >= 0 && s4ShakeLocal < 12
      ? Math.sin(s4ShakeLocal * 1.6) * 6 * (1 - s4ShakeLocal / 12)
      : 0;
  const totalShakeX = shakeX + s4ShakeX;
  const arrowS4Progress = interpolate(
    frame,
    [ARROW_DRAW_S4_START, ARROW_DRAW_S4_END],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeOut },
  );
  const maniacPulseBlur =
    frame >= MANIAC_PULSE_START
      ? 16 +
        (Math.sin(((frame - MANIAC_PULSE_START) * Math.PI * 2) / 60) * 0.5 +
          0.5) * 24
      : 16;
  const finalCaptionOp = interpolate(
    frame,
    [FINAL_CAPTION_START, FINAL_CAPTION_START + 30],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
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
        <defs>
          <linearGradient id="meter-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={MUTED} />
            <stop offset="100%" stopColor={FILL} />
          </linearGradient>
        </defs>

        <g transform={`translate(${totalShakeX} 0)`}>
          {/* === STAGE 1+2: 트리거 박스 === */}
          {triggerVisible > 0.001
            ? TRIGGERS.map((t, i) => {
                const boxOp = interpolate(
                  frame,
                  [t.appearStart, t.appearStart + 30],
                  [0, 1],
                  { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeOut },
                );
                const slideY = interpolate(
                  frame,
                  [t.appearStart, t.appearStart + 30],
                  [-30, 0],
                  { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeOut },
                );
                const cx = t.x + TRIGGER_BOX_W / 2;
                return (
                  <g
                    key={`trig-${i}`}
                    opacity={boxOp * triggerVisible}
                    transform={`translate(${cx} ${triggerCY + slideY}) scale(${triggerScale}) translate(${-cx} ${-triggerCY})`}
                  >
                    <rect
                      x={t.x}
                      y={triggerCY - TRIGGER_BOX_H / 2}
                      width={TRIGGER_BOX_W}
                      height={TRIGGER_BOX_H}
                      rx={16}
                      fill={BG_BOX}
                      stroke={MUTED}
                      strokeWidth={2}
                    />
                    <text
                      x={cx}
                      y={triggerCY}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fontSize={56}
                      fontWeight={700}
                      fill={NEUTRAL}
                    >
                      {t.label}
                    </text>
                  </g>
                );
              })
            : null}

          {/* === STAGE 2: 화살표 (트리거 박스 → 수렴점) === */}
          {s2ElementsOp > 0.001
            ? TRIGGERS.map((t, i) => {
                // 트리거 박스 하단 중앙 (scale 1, centerY 370 → bottom 420)
                const boxBottom = TRIGGER_S2_CY + TRIGGER_BOX_H / 2;
                const startX = t.x + TRIGGER_BOX_W / 2;
                const startY = boxBottom;
                const endX = MSG_BOX_CX;
                const endY = MSG_BOX_CY - MSG_BOX_H / 2;
                const dx = endX - startX;
                const dy = endY - startY;
                const len = Math.hypot(dx, dy);
                const ux = dx / len;
                const uy = dy / len;
                const tipX = endX - ux * 8;
                const tipY = endY - uy * 8;
                const curX = startX + (tipX - startX) * arrowProgress;
                const curY = startY + (tipY - startY) * arrowProgress;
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
                  <g
                    key={`arr-${i}`}
                    opacity={s2ElementsOp}
                    style={{
                      filter: "drop-shadow(0 0 10px rgba(255,59,59,0.7))",
                    }}
                  >
                    <line
                      x1={startX}
                      y1={startY}
                      x2={curX}
                      y2={curY}
                      stroke={FILL}
                      strokeWidth={6}
                      strokeLinecap="round"
                    />
                    {arrowProgress > 0.92 ? (
                      <polygon points={head} fill={FILL} />
                    ) : null}
                  </g>
                );
              })
            : null}

          {/* === 감정적 리레이즈 박스 + 충격파 === */}
          {s2ElementsOp > 0.001 && swOp > 0 ? (
            <circle
              cx={MSG_BOX_CX}
              cy={MSG_BOX_CY}
              r={swR}
              fill="none"
              stroke={FILL}
              strokeWidth={4}
              opacity={swOp * s2ElementsOp}
            />
          ) : null}
          {s2ElementsOp > 0.001 && msgOp > 0.001 ? (
            <g
              opacity={msgOp * s2ElementsOp}
              transform={`translate(${MSG_BOX_CX} ${MSG_BOX_CY}) scale(${msgScale}) translate(${-MSG_BOX_CX} ${-MSG_BOX_CY})`}
              style={{ filter: "drop-shadow(0 0 18px rgba(255,59,59,0.65))" }}
            >
              <rect
                x={MSG_BOX_CX - MSG_BOX_W / 2}
                y={MSG_BOX_CY - MSG_BOX_H / 2}
                width={MSG_BOX_W}
                height={MSG_BOX_H}
                rx={20}
                fill={FILL}
              />
              <text
                x={MSG_BOX_CX}
                y={MSG_BOX_CY}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={64}
                fontWeight={700}
                fill={NEUTRAL}
              >
                감정적 리레이즈
              </text>
            </g>
          ) : null}

          {/* === STAGE 3: 게이지 (틸트 미터 라벨 제거, 하단에 LAG → MANIAC 캡션) === */}
          {meterVisible > 0.001 ? (
            <g opacity={meterVisible}>
              {/* 게이지 배경 */}
              <rect
                x={METER_X}
                y={METER_Y - METER_H / 2}
                width={METER_W}
                height={METER_H}
                rx={30}
                fill={BG_BOX}
                stroke={TRACK}
                strokeWidth={2}
              />
              {/* 게이지 채움 (그라디언트) */}
              <rect
                x={METER_X}
                y={METER_Y - METER_H / 2}
                width={METER_W}
                height={METER_H}
                rx={30}
                fill="url(#meter-grad)"
                opacity={0.85}
              />
              {/* 좌측 끝 라벨 "전략적" */}
              <text
                x={410}
                y={540}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={40}
                fontWeight={700}
                fill={NEUTRAL}
              >
                전략적
              </text>
              {/* 우측 끝 라벨 "감정적" */}
              <text
                x={1510}
                y={540}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={40}
                fontWeight={700}
                fill={FILL}
              >
                감정적
              </text>
              {/* 마커 */}
              <circle
                cx={markerX}
                cy={METER_Y}
                r={24 * markerPulse}
                fill={NEUTRAL}
                style={{
                  filter: "drop-shadow(0 0 12px rgba(255,255,255,0.6))",
                }}
              />
            </g>
          ) : null}

          {/* === LAG → MANIAC (게이지 아래로 통합) === */}
          {s4Op > 0.001 ? (
            <g opacity={s4Op}>
              {/* LAG */}
              <text
                x={LAG_X}
                y={TEXT_Y}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={100}
                fontWeight={800}
                fill={NEUTRAL}
              >
                LAG
              </text>
              {/* → */}
              <text
                x={ARROW_X}
                y={TEXT_Y}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={80}
                fontWeight={800}
                fill={FILL}
                style={{ filter: "drop-shadow(0 0 14px rgba(255,59,59,0.7))" }}
              >
                →
              </text>
              {/* MANIAC */}
              <text
                x={MANIAC_X}
                y={TEXT_Y}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={100}
                fontWeight={800}
                fill={FILL}
                style={{
                  filter: `drop-shadow(0 0 ${maniacPulseBlur}px rgba(255,59,59,0.85))`,
                }}
              >
                MANIAC
              </text>
            </g>
          ) : null}
        </g>
      </svg>
    </div>
  );
};
