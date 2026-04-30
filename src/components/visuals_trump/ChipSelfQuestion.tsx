import React from "react";
import {
  Easing,
  interpolate,
  useCurrentFrame,
} from "remotion";
import type { VisualProps } from "./types";

interface ChipSelfQuestionData {
  // 무시
}

// 단일 SVG 좌표계 = screen (1920×1080)
const SCREEN_W = 1920;
const SCREEN_H = 1080;
const SAFE_X = 80;
const SAFE_Y = 280;

// 색상
const FILL = "#FF3B3B"; // ✗
const GREEN = "#22C55E"; // ✓
const PUSH_COLOR = "#FFD23F"; // 밀어내는 칩/화살표 (빨강과 구분)
const NEUTRAL = "#FFFFFF";
const MUTED = "#888780";
const NEUTRAL_TEXT = "#B4B2A9";
const BG_BOX = "#1A1F28";

// 좌우 영역
const LEFT_CX = 480;
const RIGHT_CX = 1440;

// 말풍선 박스
const BOX_W = 440;
const BOX_H = 140;
const BOX_Y = 400;

// 칩 푸쉬 영역
const PUSH_Y = 640;
const HAND_W = 120;
const HAND_H = 36;
const CHIP_W = 90;
const CHIP_H = 30;
const CHIP_COUNT = 5;
const CHIP_GAP = 6;

// 스테이지 (30fps, 420f 총 14s)
const S1_END = 120;
const S2_END = 240;
const S3_END = 360;

export const ChipSelfQuestion: React.FC<VisualProps<ChipSelfQuestionData>> =
  () => {
    const frame = useCurrentFrame();

    const easeOut = Easing.out(Easing.cubic);

    // 칩 푸쉬 동작 (좌→우 60px 이동, 주기 60프레임 무한)
    const pushOffset =
      ((frame % 60) / 60) * 60 - 30; // -30 ~ +30 oscillating
    // Or: 0 → 60 → 0 cycle. Let me use sin for smooth.
    const pushX = Math.sin((frame * Math.PI * 2) / 60) * 30;

    // S2 진입 시 말풍선 텍스트 트랜지션
    const questionOp = interpolate(frame, [S1_END - 30, S1_END], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const labelOp = interpolate(frame, [S1_END, S1_END + 30], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

    // S3 결과 (✓ / ✗) 페이드인
    const resultOp = interpolate(frame, [S2_END, S2_END + 30], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: easeOut,
    });

    // S3 우측 칩 진동 (감정)
    const rightVibrate =
      frame >= S2_END
        ? Math.sin((frame * Math.PI * 2) / 8) * 4
        : 0;

    // S4 하단 카피
    const finalCaptionOp = interpolate(
      frame,
      [S3_END, S3_END + 30],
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
          {/* === 좌측 영역 === */}
          <SideArea
            cx={LEFT_CX}
            mainColor={NEUTRAL}
            label="전략"
            questionOp={questionOp}
            labelOp={labelOp}
            pushX={pushX}
            vibrateX={0}
            chipColor={PUSH_COLOR}
            isLeft={true}
            resultOp={resultOp}
          />

          {/* === 중앙 = === */}
          <text
            x={960}
            y={PUSH_Y}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={160}
            fontWeight={800}
            fill={NEUTRAL}
          >
            =
          </text>

          {/* === 우측 영역 === */}
          <SideArea
            cx={RIGHT_CX}
            mainColor={FILL}
            label="감정"
            questionOp={questionOp}
            labelOp={labelOp}
            pushX={pushX}
            vibrateX={rightVibrate}
            chipColor={PUSH_COLOR}
            isLeft={false}
            resultOp={resultOp}
          />

          {/* 머릿속 캡션 (좌우) */}
          <text
            x={LEFT_CX}
            y={320}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={40}
            fontWeight={500}
            fill={MUTED}
          >
            머릿속:
          </text>
          <text
            x={RIGHT_CX}
            y={320}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={40}
            fontWeight={500}
            fill={MUTED}
          >
            머릿속:
          </text>


          {/* === 하단 카피 === */}
          {finalCaptionOp > 0.001 ? (
            <text
              x={960}
              y={900}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize={76}
              fontWeight={800}
              fill={NEUTRAL}
              opacity={finalCaptionOp}
              style={{
                filter:
                  "drop-shadow(0 0 24px rgba(255,255,255,0.45)) drop-shadow(0 0 14px rgba(255,59,59,0.55))",
              }}
            >
              지금 이 칩, 전략인가 감정인가?
            </text>
          ) : null}
        </svg>
      </div>
    );
  };

const SideArea: React.FC<{
  cx: number;
  mainColor: string;
  label: string;
  questionOp: number;
  labelOp: number;
  pushX: number;
  vibrateX: number;
  chipColor: string;
  isLeft: boolean;
  resultOp: number;
}> = ({ cx, mainColor, label, questionOp, labelOp, pushX, vibrateX, chipColor, isLeft, resultOp }) => {
  const totalChipsW = CHIP_W * CHIP_COUNT + CHIP_GAP * (CHIP_COUNT - 1);
  // 푸쉬 영역 시작 x (손은 칩 좌측에서 미는 형태)
  const handX = cx - totalChipsW / 2 - HAND_W - 10 + pushX + vibrateX;
  const handY = PUSH_Y - HAND_H / 2;

  // 결과 마커 위치 (✓ / ✗)
  const resultX = cx + totalChipsW / 2 + 60;

  return (
    <g>
      {/* 말풍선 박스 */}
      <rect
        x={cx - BOX_W / 2}
        y={BOX_Y}
        width={BOX_W}
        height={BOX_H}
        rx={16}
        fill={BG_BOX}
        stroke={mainColor}
        strokeWidth={2}
      />
      {/* 말풍선 꼬리 */}
      <polygon
        points={`${cx - 12},${BOX_Y + BOX_H} ${cx + 12},${BOX_Y + BOX_H} ${cx},${BOX_Y + BOX_H + 16}`}
        fill={BG_BOX}
        stroke={mainColor}
        strokeWidth={2}
      />
      {/* 박스 안 텍스트 (S1: ?, S2~: label) */}
      <text
        x={cx}
        y={BOX_Y + BOX_H / 2}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={80}
        fontWeight={800}
        fill={mainColor}
        opacity={questionOp}
      >
        ?
      </text>
      <text
        x={cx}
        y={BOX_Y + BOX_H / 2}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={80}
        fontWeight={800}
        fill={mainColor}
        opacity={labelOp}
      >
        {label}
      </text>

      {/* 손/팔 */}
      <rect
        x={handX}
        y={handY}
        width={HAND_W}
        height={HAND_H}
        rx={6}
        fill={MUTED}
      />
      {/* 칩 5개 */}
      {Array.from({ length: CHIP_COUNT }).map((_, i) => {
        const chipX =
          cx - totalChipsW / 2 + i * (CHIP_W + CHIP_GAP) + pushX + vibrateX;
        return (
          <rect
            key={`chip-${i}`}
            x={chipX}
            y={PUSH_Y - CHIP_H / 2}
            width={CHIP_W}
            height={CHIP_H}
            rx={4}
            fill={chipColor}
          />
        );
      })}
      {/* 화살표 (칩 우측) — 푸쉬 색 */}
      {(() => {
        const arrowStartX = cx + totalChipsW / 2 + pushX + vibrateX + 6;
        const arrowEndX = arrowStartX + 42;
        return (
          <g>
            <line
              x1={arrowStartX}
              y1={PUSH_Y}
              x2={arrowEndX}
              y2={PUSH_Y}
              stroke={PUSH_COLOR}
              strokeWidth={6}
              strokeLinecap="round"
            />
            <polygon
              points={`${arrowEndX + 16},${PUSH_Y} ${arrowEndX},${PUSH_Y - 12} ${arrowEndX},${PUSH_Y + 12}`}
              fill={PUSH_COLOR}
            />
          </g>
        );
      })()}

      {/* 결과 마커 ✓ (초록) / ✗ (빨강) — 확대 */}
      {resultOp > 0.001 ? (
        <text
          x={isLeft ? 720 : 1600}
          y={620}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={140}
          fontWeight={800}
          fill={isLeft ? GREEN : FILL}
          opacity={resultOp}
          style={{
            filter: isLeft
              ? "drop-shadow(0 0 28px rgba(34,197,94,0.85))"
              : "drop-shadow(0 0 28px rgba(255,59,59,0.85))",
          }}
        >
          {isLeft ? "✓" : "✗"}
        </text>
      ) : null}
    </g>
  );
};
