import React from "react";
import {
  Easing,
  interpolate,
  useCurrentFrame,
} from "remotion";
import type { VisualProps } from "./types";

interface MadmanData {
  spectrum?: { left: string; right: string; trumpPosition: number };
  realActions?: string[];
  principle?: string;
}

// 단일 SVG 좌표계 = screen (1920×1080)
const SCREEN_W = 1920;
const SCREEN_H = 1080;
const SAFE_X = 80;
const SAFE_Y = 280;

// 색상
const FILL = "#FF3B3B";
const FILL_LIGHT = "#FF6B6B";
const MUTED = "#888780";
const NEUTRAL = "#B4B2A9";
const TRACK = "#1c2238";

// 스펙트럼
const SPECTRUM_X_MIN = 120;
const SPECTRUM_X_MAX = 1800;
const SPECTRUM_Y = 540;
const HIGHLIGHT_X_MIN = 900;
const HIGHLIGHT_X_MAX = 1300;
const DOT_RADIUS = 36; // 24 → 36

// Stage 1 진동 (보통 LAG): ±120, 주기 60
const S1_DOT_CENTER = 1000;
const S1_AMP = 120;
const S1_PERIOD = 60;

// Stage 2 진동 (트럼프): ±280, 주기 30
const S2_DOT_CENTER = 1100;
const S2_AMP = 280;
const S2_PERIOD = 30;

// 스테이지 타이밍
const TRANS_START = 420;
const TRANS_END = 480;

// 화살표 길이
const ARR_LEN = 24;

export const MadmanTheory: React.FC<VisualProps<MadmanData>> = () => {
  const frame = useCurrentFrame();

  // Stage 1 → 2 전환 진행도
  const t = interpolate(frame, [TRANS_START, TRANS_END], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // 점 x 좌표 블렌드
  const xS1 =
    S1_DOT_CENTER + Math.sin((frame * Math.PI * 2) / S1_PERIOD) * S1_AMP;
  const xS2 =
    S2_DOT_CENTER + Math.sin((frame * Math.PI * 2) / S2_PERIOD) * S2_AMP;
  const dotX = xS1 * (1 - t) + xS2 * t;

  // 잔상 (Stage 2): 6 / 12 / 18 프레임 전, opacity 0.5 / 0.3 / 0.15
  const xS2_6 =
    S2_DOT_CENTER +
    Math.sin(((frame - 6) * Math.PI * 2) / S2_PERIOD) * S2_AMP;
  const xS2_12 =
    S2_DOT_CENTER +
    Math.sin(((frame - 12) * Math.PI * 2) / S2_PERIOD) * S2_AMP;
  const xS2_18 =
    S2_DOT_CENTER +
    Math.sin(((frame - 18) * Math.PI * 2) / S2_PERIOD) * S2_AMP;
  const trailOp = interpolate(frame, [TRANS_END, TRANS_END + 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 글로우 펄스 (Stage 2 시작 후): blur 16 ↔ 40
  const glowBlur =
    frame >= TRANS_END
      ? 16 +
        (Math.sin(((frame - TRANS_END) * Math.PI * 2) / 60) * 0.5 + 0.5) * 24
      : 0;

  // 하단 캡션은 "내가 비이성적으로 보이면..." 나레이션 시점부터 등장 (~27s = frame 810)
  // 페이드인 후 3번 깜빡임 강조
  const finalCaptionOp = interpolate(
    frame,
    [810, 840, 846, 852, 858, 864, 870, 876],
    [0, 1, 0.2, 1, 0.2, 1, 0.2, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const arrowOp = 1 - t;

  // 점 위/아래 라벨 위치
  const dotLabelY = SPECTRUM_Y - DOT_RADIUS - 60; // +60 위
  const arrowY = SPECTRUM_Y + DOT_RADIUS + 50; // 점 아래 +50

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
        {/* 빨간 강조 구간 (LAG ~ MANIAC 라벨은 삭제) */}
        <rect
          x={HIGHLIGHT_X_MIN}
          y={SPECTRUM_Y - 36}
          width={HIGHLIGHT_X_MAX - HIGHLIGHT_X_MIN}
          height={72}
          rx={10}
          fill="rgba(255,59,59,0.3)"
        />

        {/* 스펙트럼 바 */}
        <line
          x1={SPECTRUM_X_MIN}
          y1={SPECTRUM_Y}
          x2={SPECTRUM_X_MAX}
          y2={SPECTRUM_Y}
          stroke={TRACK}
          strokeWidth={8}
          strokeLinecap="round"
        />

        {/* 좌우 끝 라벨 */}
        <text
          x={SPECTRUM_X_MIN}
          y={SPECTRUM_Y + 60}
          textAnchor="start"
          dominantBaseline="hanging"
          fontSize={44}
          fontWeight={600}
          fill={MUTED}
          letterSpacing="0.08em"
        >
          이성
        </text>
        <text
          x={SPECTRUM_X_MAX}
          y={SPECTRUM_Y + 60}
          textAnchor="end"
          dominantBaseline="hanging"
          fontSize={44}
          fontWeight={600}
          fill={MUTED}
          letterSpacing="0.08em"
        >
          광기
        </text>

        {/* 잔상 (Stage 2) — 18 / 12 / 6 프레임 순 (오래된 → 최근) */}
        {trailOp > 0.001 ? (
          <g>
            <circle
              cx={xS2_18}
              cy={SPECTRUM_Y}
              r={DOT_RADIUS}
              fill={FILL}
              opacity={0.15 * trailOp}
            />
            <circle
              cx={xS2_12}
              cy={SPECTRUM_Y}
              r={DOT_RADIUS}
              fill={FILL}
              opacity={0.3 * trailOp}
            />
            <circle
              cx={xS2_6}
              cy={SPECTRUM_Y}
              r={DOT_RADIUS}
              fill={FILL}
              opacity={0.5 * trailOp}
            />
          </g>
        ) : null}

        {/* 메인 점 (회색 ↔ 빨강) */}
        <g
          style={
            frame >= TRANS_END
              ? {
                  filter: `drop-shadow(0 0 ${glowBlur}px rgba(255,59,59,0.85))`,
                }
              : undefined
          }
        >
          <circle
            cx={dotX}
            cy={SPECTRUM_Y}
            r={DOT_RADIUS}
            fill={MUTED}
            opacity={1 - t}
          />
          <circle
            cx={dotX}
            cy={SPECTRUM_Y}
            r={DOT_RADIUS}
            fill={FILL}
            stroke={FILL_LIGHT}
            strokeWidth={3}
            opacity={t}
          />
        </g>

        {/* 점 위 라벨 ("보통 LAG" → "트럼프") */}
        <text
          x={dotX}
          y={dotLabelY}
          textAnchor="middle"
          dominantBaseline="alphabetic"
          fontSize={48}
          fontWeight={600}
          fill={NEUTRAL}
          opacity={1 - t}
        >
          보통 LAG
        </text>
        <text
          x={dotX}
          y={dotLabelY}
          textAnchor="middle"
          dominantBaseline="alphabetic"
          fontSize={56}
          fontWeight={700}
          fill={FILL}
          opacity={t}
        >
          트럼프
        </text>

        {/* 좌우 화살표 + 라벨 (Stage 1) */}
        <g opacity={arrowOp}>
          <line
            x1={dotX}
            y1={arrowY}
            x2={dotX - ARR_LEN}
            y2={arrowY}
            stroke={MUTED}
            strokeWidth={2}
          />
          <polygon
            points={`${dotX - ARR_LEN},${arrowY} ${dotX - ARR_LEN + 6},${arrowY - 4} ${dotX - ARR_LEN + 6},${arrowY + 4}`}
            fill={MUTED}
          />
          <text
            x={dotX - ARR_LEN - 10}
            y={arrowY}
            textAnchor="end"
            dominantBaseline="middle"
            fontSize={36}
            fontWeight={500}
            fill={MUTED}
          >
            블러프 과다
          </text>

          <line
            x1={dotX}
            y1={arrowY}
            x2={dotX + ARR_LEN}
            y2={arrowY}
            stroke={MUTED}
            strokeWidth={2}
          />
          <polygon
            points={`${dotX + ARR_LEN},${arrowY} ${dotX + ARR_LEN - 6},${arrowY - 4} ${dotX + ARR_LEN - 6},${arrowY + 4}`}
            fill={MUTED}
          />
          <text
            x={dotX + ARR_LEN + 10}
            y={arrowY}
            textAnchor="start"
            dominantBaseline="middle"
            fontSize={36}
            fontWeight={500}
            fill={MUTED}
          >
            밸류 과다
          </text>
        </g>

        {/* 하단 메인 카피 (해당 TTS 시점부터 등장, 3번 깜빡임 강조) */}
        <text
          x={960}
          y={820}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={72}
          fontWeight={700}
          opacity={finalCaptionOp}
          style={{
            filter: "drop-shadow(0 0 24px rgba(255,59,59,0.85)) drop-shadow(0 0 12px rgba(255,59,59,0.6))",
          }}
        >
          <tspan fill={NEUTRAL}>“내가 비이성적으로 보이면 </tspan>
          <tspan fill={FILL}>상대는 나를 건들이지 않는다.”</tspan>
        </text>
      </svg>
    </div>
  );
};
