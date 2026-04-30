import React from "react";
import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { VisualProps } from "./types";

interface AnchoringData {
  trump?: { action?: string; size?: string };
  opponent?: { reaction?: string };
  result?: { phrase?: string; explain?: string };
  caption?: string;
}

// 단일 SVG 좌표계 = screen (1920×1080)
const SCREEN_W = 1920;
const SCREEN_H = 1080;
const SAFE_X = 80;
const SAFE_Y = 280;

// 색상 (3톤만)
const FILL = "#FF3B3B";
const NEUTRAL = "#FFFFFF";
const MUTED = "#888780";
const NEUTRAL_TEXT = "#B4B2A9";
const TRACK = "#4A4A4A";
const BG_BOX = "#1A1F28";

// === 슬라이더 ===
const SLIDER_X_MIN = 200;
const SLIDER_X_MAX = 1720;
const SLIDER_Y = 700; // 그래프 영역 전체 하단 이동

// === 마커 위치 ===
const ANCHOR_X = 960; // 50% = 200 + 0.5*1520
const TARGET_X = 428; // 15% = 200 + 0.15*1520
const MARKER_LINE_Y_TOP = 680;
const MARKER_LINE_Y_BOTTOM = 720;

// === 박스 (확대) ===
const BOX_LEFT_X = 240;
const BOX_LEFT_CX = 540;
const BOX_RIGHT_X = 1080;
const BOX_RIGHT_CX = 1380;
const BOX_Y = 380;
const BOX_W = 600;
const BOX_H = 320;

// === 점선 화살표 / 캡션 ===
const ARROW_Y = 780;
const CAPTION_Y = 820;

// === 하단 카피 ===
const FINAL_CAPTION_Y = 820;

// === 스테이지 (30fps, 총 1050f) ===
const S1_END = 210;
const S2_END = 480;
const S3_END = 720;
const S4_END = 900;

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

export const AnchoringNegotiation: React.FC<VisualProps<AnchoringData>> =
  () => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();

    const easeOut = Easing.out(Easing.cubic);

    // 스테이지 opacity
    const s1Op = fadeRange(frame, -30, 0, S1_END - 30, S1_END);
    const s2Op = fadeRange(frame, S1_END - 30, S1_END, S2_END - 30, S2_END);
    const s5Op = interpolate(frame, [S4_END - 30, S4_END], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

    // ANCHOR 등장 후 박스 등장과 함께 페이드아웃
    const anchorVisible = interpolate(
      frame,
      [S1_END - 30, S1_END, S3_END + 30, S3_END + 60],
      [0, 1, 1, 0],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
    );
    // 슬라이더 영역 전체 페이드아웃 (박스 등장 시)
    const sliderAreaOp = interpolate(
      frame,
      [S3_END + 30, S3_END + 60],
      [1, 0],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
    );
    const anchorSpringV = spring({
      frame: frame - S1_END,
      fps,
      config: { damping: 9, mass: 0.5, stiffness: 200 },
    });
    const anchorScale = interpolate(anchorSpringV, [0, 0.6, 1], [0.5, 1.2, 1]);

    // ANCHOR 펄스 링 (무한)
    const pulseFrame = frame - S1_END;
    const pulseT = pulseFrame >= 0 ? (pulseFrame % 60) / 60 : 0;
    const anchorPulseR = pulseT * 100;
    const anchorPulseOp = 0.8 * (1 - pulseT);

    // 화살표 진행 + 흐름
    const arrowProgress = interpolate(frame, [S2_END, S2_END + 60], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: easeOut,
    });
    const arrowDashFlow = ((frame % 60) / 60) * 20;
    const arrowVisible = interpolate(
      frame,
      [S2_END - 30, S2_END],
      [0, 1],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
    );

    // TARGET 마커 — 점선이 15%에 도달하는 순간 등장 (S2_END+60 = 540)
    const TARGET_APPEAR = S2_END + 60;
    const targetSpringV = spring({
      frame: frame - TARGET_APPEAR,
      fps,
      config: { damping: 9, mass: 0.5, stiffness: 200 },
    });
    const targetScale = interpolate(targetSpringV, [0, 0.6, 1], [0.5, 1.2, 1]);
    const targetVisible = interpolate(
      frame,
      [TARGET_APPEAR - 30, TARGET_APPEAR, S3_END + 30, S3_END + 60],
      [0, 1, 1, 0],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
    );

    // 박스 (S4)
    const box1Op = interpolate(
      frame,
      [S3_END + 30, S3_END + 60],
      [0, 1],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeOut },
    );
    const box2Op = interpolate(
      frame,
      [S3_END + 60, S3_END + 90],
      [0, 1],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeOut },
    );

    // S5 트럼프 박스 펄스 글로우
    const trumpGlowBlur =
      frame >= S4_END
        ? 16 +
          (Math.sin(((frame - S4_END) * Math.PI * 2) / 60) * 0.5 + 0.5) * 24
        : 16;

    // 하단 카피 페이드인
    const finalCaptionOp = interpolate(
      frame,
      [S4_END + 30, S4_END + 60],
      [0, 1],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
    );

    // 말풍선 가시성 (사용 안 하지만 TS 호환을 위해 보존된 변수 — 본 spec에는 없음)
    // 본 스펙은 박스 바로 사용하므로 말풍선은 생략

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
          {/* === 슬라이더 바 + 끝 라벨 (박스 등장 시 페이드아웃) === */}
          <g opacity={sliderAreaOp}>
            <line
              x1={SLIDER_X_MIN}
              y1={SLIDER_Y}
              x2={SLIDER_X_MAX}
              y2={SLIDER_Y}
              stroke={TRACK}
              strokeWidth={6}
              strokeLinecap="round"
            />
            <text
              x={180}
              y={SLIDER_Y + 10}
              textAnchor="end"
              dominantBaseline="middle"
              fontSize={44}
              fontWeight={500}
              fill={MUTED}
            >
              0%
            </text>
            <text
              x={1740}
              y={SLIDER_Y + 10}
              textAnchor="start"
              dominantBaseline="middle"
              fontSize={44}
              fontWeight={500}
              fill={MUTED}
            >
              100%
            </text>
          </g>

          {/* === STAGE 1: 중앙 큰 텍스트 (한 줄, 빨강) === */}
          {s1Op > 0.001 ? (
            <text
              x={960}
              y={440}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize={60}
              fontWeight={700}
              fill={FILL}
              opacity={s1Op}
              style={{
                filter: "drop-shadow(0 0 18px rgba(255,59,59,0.6))",
              }}
            >
              정보를 더 가진 쪽이 이긴다 = 포지션
            </text>
          ) : null}

          {/* === ANCHOR 펄스 링 (무한) === */}
          {anchorVisible > 0.001 ? (
            <circle
              cx={ANCHOR_X}
              cy={SLIDER_Y}
              r={anchorPulseR}
              fill="none"
              stroke={FILL}
              strokeWidth={3}
              opacity={anchorPulseOp * anchorVisible}
            />
          ) : null}

          {/* === ANCHOR 마커 === */}
          {anchorVisible > 0.001 ? (
            <g opacity={anchorVisible}>
              <g
                transform={`translate(${ANCHOR_X} ${SLIDER_Y}) scale(${anchorScale}) translate(${-ANCHOR_X} ${-SLIDER_Y})`}
              >
                {/* 세로선 */}
                <line
                  x1={ANCHOR_X}
                  y1={MARKER_LINE_Y_TOP}
                  x2={ANCHOR_X}
                  y2={MARKER_LINE_Y_BOTTOM}
                  stroke={FILL}
                  strokeWidth={10}
                  strokeLinecap="round"
                  style={{
                    filter: "drop-shadow(0 0 8px rgba(255,59,59,0.6))",
                  }}
                />
                {/* 라벨 "ANCHOR" — y=340 */}
                <text
                  x={ANCHOR_X}
                  y={540}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize={40}
                  fontWeight={700}
                  fill={FILL}
                >
                  던진 값
                </text>
                {/* 숫자 "50%" — y=420 */}
                <text
                  x={ANCHOR_X}
                  y={620}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize={96}
                  fontWeight={700}
                  fill={FILL}
                  style={{
                    filter: "drop-shadow(0 0 32px rgba(255,59,59,0.85))",
                  }}
                >
                  50%
                </text>
              </g>
            </g>
          ) : null}

          {/* === 점선 화살표 (50% → 15%) === */}
          {arrowVisible * sliderAreaOp > 0.001 ? (
            <g opacity={arrowVisible * sliderAreaOp}>
              <ArrowDashed
                x1={ANCHOR_X - 10}
                x2={TARGET_X + 10}
                y={ARROW_Y}
                progress={arrowProgress}
                dashFlow={arrowDashFlow}
              />
              {/* 캡션 — y=620 (점선 아래) */}
              <text
                x={(ANCHOR_X + TARGET_X) / 2}
                y={CAPTION_Y}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={40}
                fontWeight={500}
                fill={NEUTRAL_TEXT}
                opacity={arrowProgress}
              >
                양보하는 척
              </text>
            </g>
          ) : null}

          {/* === TARGET 마커 === */}
          {targetVisible > 0.001 ? (
            <g opacity={targetVisible}>
              <g
                transform={`translate(${TARGET_X} ${SLIDER_Y}) scale(${targetScale}) translate(${-TARGET_X} ${-SLIDER_Y})`}
              >
                <line
                  x1={TARGET_X}
                  y1={MARKER_LINE_Y_TOP}
                  x2={TARGET_X}
                  y2={MARKER_LINE_Y_BOTTOM}
                  stroke={NEUTRAL}
                  strokeWidth={10}
                  strokeLinecap="round"
                />
                <text
                  x={TARGET_X}
                  y={540}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize={40}
                  fontWeight={700}
                  fill={NEUTRAL}
                >
                  원래 목표
                </text>
                <text
                  x={TARGET_X}
                  y={620}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize={96}
                  fontWeight={700}
                  fill={NEUTRAL}
                  style={{
                    filter: "drop-shadow(0 0 16px rgba(255,255,255,0.3))",
                  }}
                >
                  15%
                </text>
              </g>
            </g>
          ) : null}

          {/* === 박스 1: 상대 === */}
          {box1Op > 0.001 ? (
            <g opacity={box1Op}>
              <rect
                x={BOX_LEFT_X}
                y={BOX_Y}
                width={BOX_W}
                height={BOX_H}
                rx={24}
                fill={BG_BOX}
                stroke={MUTED}
                strokeWidth={4}
              />
              <text
                x={BOX_LEFT_CX}
                y={BOX_Y + 130}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={96}
                fontWeight={700}
                fill={NEUTRAL_TEXT}
              >
                상대
              </text>
              <text
                x={BOX_LEFT_CX}
                y={BOX_Y + 230}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={56}
                fontWeight={500}
                fill={MUTED}
              >
                50→15, 승리한 기분
              </text>
            </g>
          ) : null}

          {/* === 박스 2: 트럼프 (S5 펄스 글로우) === */}
          {box2Op > 0.001 ? (
            <g
              opacity={box2Op}
              style={{
                filter: `drop-shadow(0 0 ${trumpGlowBlur}px rgba(255,59,59,0.7))`,
              }}
            >
              <rect
                x={BOX_RIGHT_X}
                y={BOX_Y}
                width={BOX_W}
                height={BOX_H}
                rx={24}
                fill={BG_BOX}
                stroke={FILL}
                strokeWidth={4}
              />
              <text
                x={BOX_RIGHT_CX}
                y={BOX_Y + 130}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={96}
                fontWeight={700}
                fill={FILL}
              >
                트럼프
              </text>
              <text
                x={BOX_RIGHT_CX}
                y={BOX_Y + 230}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={64}
                fontWeight={500}
                fill={NEUTRAL}
              >
                원래 목표: 15%
              </text>
            </g>
          ) : null}

        </svg>
      </div>
    );
  };

// ───── 점선 흐름 화살표 ─────
const ArrowDashed: React.FC<{
  x1: number;
  x2: number;
  y: number;
  progress: number;
  dashFlow: number;
}> = ({ x1, x2, y, progress, dashFlow }) => {
  const dx = x2 - x1;
  const curX = x1 + dx * progress;
  const HEAD_LEN = 24;
  const HEAD_W = 16;
  const dir = dx < 0 ? -1 : 1;
  const tipX = x2;
  const hbx = tipX - dir * HEAD_LEN;
  const headPoints = [
    `${tipX},${y}`,
    `${hbx},${y - HEAD_W / 2}`,
    `${hbx},${y + HEAD_W / 2}`,
  ].join(" ");

  return (
    <g style={{ filter: "drop-shadow(0 0 10px rgba(255,59,59,0.7))" }}>
      <line
        x1={x1}
        y1={y}
        x2={curX}
        y2={y}
        stroke={"#FF3B3B"}
        strokeWidth={4}
        strokeLinecap="round"
        strokeDasharray="12 8"
        strokeDashoffset={dashFlow}
      />
      {progress > 0.92 ? <polygon points={headPoints} fill={"#FF3B3B"} /> : null}
    </g>
  );
};
