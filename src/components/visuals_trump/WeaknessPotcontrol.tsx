import React from "react";
import {
  Easing,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { riseAndScale, stackDrop } from "../../utils/dynamics";
import type { VisualProps } from "./types";

interface PotcontrolData {
  weaknessNum?: number;
  contrast?: { good: string; trump: string };
  visual?: { allChips: string; vsX: string; virus: string };
  case?: { year: string; event: string; result: string };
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
const BG_BOX = "#1A1F28";

// === 상단 비교 박스 ===
const TOP_BOX_Y = 300;
const TOP_BOX_W = 600;
const TOP_BOX_H = 140;
const LEFT_BOX_CX = 520;
const RIGHT_BOX_CX = 1400;

// === 중앙 비주얼 ===
const CENTER_Y = 620;
const CHIP_CX = 540;
const X_CX = 960;
const VIRUS_CX = 1380;

// 칩탑
const CHIP_W = 220;
const CHIP_H = 14;
const CHIP_PER = 16;
const CHIP_COUNT = 16;
const CHIP_BASE_Y = 750;

// 바이러스 이미지
const VIRUS_W = 240;
const VIRUS_H = 240;
const VIRUS_X = VIRUS_CX - VIRUS_W / 2;
const VIRUS_Y = CENTER_Y - VIRUS_H / 2;

// 비주얼 라벨 y
const VISUAL_LABEL_Y = 780;

// === 하단 박스 ===
const CARD_BOX_CX = 960;
const CARD_BOX_Y = 880;
const CARD_BOX_W = 1500;
const CARD_BOX_H = 140;
const CARD_BOX_X = CARD_BOX_CX - CARD_BOX_W / 2;
const CARD_LEFT_CX = 510;
const CARD_DIVIDER_X = 780;
const CARD_RIGHT_CX = 1290;

// === 등장 타이밍 (30fps, 25초 = 750f 기준) ===
const LEFT_BOX_START = 150;
const RIGHT_BOX_START = 210;
const CHIP_START = 360;
const X_START = 420;
const VIRUS_START = 450;
const BOTTOM_BOX_START = 540;

export const WeaknessPotcontrol: React.FC<VisualProps<PotcontrolData>> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const easeOut = Easing.out(Easing.cubic);

  // 상단 박스 등장
  const leftBoxAnim = riseAndScale(frame, LEFT_BOX_START, fps);
  const rightBoxAnim = riseAndScale(frame, RIGHT_BOX_START, fps);

  // X 등장 (spring scale 0 → 1.2 → 1)
  const xSpringV = spring({
    frame: frame - X_START,
    fps,
    from: 0,
    to: 1,
    config: { damping: 8, mass: 0.5, stiffness: 200 },
  });
  const xScale = interpolate(xSpringV, [0, 0.6, 1], [0, 1.2, 1]);
  const xOpacity = interpolate(frame, [X_START, X_START + 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 바이러스 등장 (페이드인 + scale 0.9→1)
  const virusOpacity = interpolate(
    frame,
    [VIRUS_START, VIRUS_START + 30],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeOut },
  );
  const virusSpringV = spring({
    frame: frame - VIRUS_START,
    fps,
    from: 0.9,
    to: 1,
    config: { damping: 14, mass: 0.7, stiffness: 150 },
  });

  // 칩탑 미세 펄스
  const chipPulse = 1 + Math.sin((frame * Math.PI * 2) / 60) * 0.015;

  // X 회전 진동
  const xRotation = Math.sin((frame * Math.PI * 2) / 30) * 3;

  // 하단 박스 등장
  const cardBoxOpacity = interpolate(
    frame,
    [BOTTOM_BOX_START, BOTTOM_BOX_START + 30],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeOut },
  );
  const cardBoxSpring = spring({
    frame: frame - BOTTOM_BOX_START,
    fps,
    from: 0.9,
    to: 1,
    config: { damping: 14, mass: 0.7, stiffness: 150 },
  });

  // 박스 펄스 글로우 (등장 완료 후)
  const pulseStart = BOTTOM_BOX_START + 60;
  const pulseGlow =
    frame >= pulseStart
      ? 16 + (Math.sin(((frame - pulseStart) * Math.PI * 2) / 90) * 0.5 + 0.5) * 16
      : 16;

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
        {/* === 상단 비교 박스 === */}
        <CompareBox
          cx={LEFT_BOX_CX}
          y={TOP_BOX_Y}
          label="좋은 LAG"
          body="팟을 키울 때와 줄일 때를 안다"
          accent="#22C55E"
          anim={leftBoxAnim}
        />
        <CompareBox
          cx={RIGHT_BOX_CX}
          y={TOP_BOX_Y}
          label="트럼프"
          body="모든 팟에서 전속력"
          accent={FILL}
          anim={rightBoxAnim}
        />

        {/* === 칩탑 === */}
        <g
          transform={`translate(${CHIP_CX} ${CHIP_BASE_Y}) scale(${chipPulse}) translate(${-CHIP_CX} ${-CHIP_BASE_Y})`}
        >
          {Array.from({ length: CHIP_COUNT }).map((_, i) => {
            const cy = CHIP_BASE_Y - CHIP_H / 2 - i * CHIP_PER;
            const drop = stackDrop(frame, CHIP_START, i, fps);
            return (
              <ellipse
                key={i}
                cx={CHIP_CX}
                cy={cy + drop.y * 0.3}
                rx={CHIP_W / 2}
                ry={CHIP_H / 2}
                fill="#22C55E"
                stroke="#4ADE80"
                strokeWidth={1.4}
                opacity={drop.opacity}
                style={{ filter: "drop-shadow(0 0 8px rgba(34,197,94,0.55))" }}
              />
            );
          })}
        </g>
        {/* BET MAX 라벨 (칩탑 아래) */}
        <text
          x={CHIP_CX}
          y={VISUAL_LABEL_Y}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={32}
          fontWeight={800}
          fill={NEUTRAL}
          letterSpacing="0.1em"
          opacity={interpolate(
            frame,
            [CHIP_START + 30, CHIP_START + 60],
            [0, 1],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
          )}
        >
          BET MAX
        </text>


        {/* 우측 바이러스 (코로나.png) */}
        <g
          opacity={virusOpacity}
          transform={`translate(${VIRUS_CX} ${CENTER_Y}) scale(${virusSpringV}) translate(${-VIRUS_CX} ${-CENTER_Y})`}
        >
          <image
            href={staticFile("trump/코로나.png")}
            x={VIRUS_X}
            y={VIRUS_Y}
            width={VIRUS_W}
            height={VIRUS_H}
            preserveAspectRatio="xMidYMid meet"
          />
        </g>
        {/* 바이러스 라벨 */}
        <text
          x={VIRUS_CX}
          y={VISUAL_LABEL_Y}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={32}
          fontWeight={700}
          fill={NEUTRAL}
          opacity={interpolate(
            frame,
            [VIRUS_START + 20, VIRUS_START + 50],
            [0, 1],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
          )}
        >
          바이러스
        </text>

        {/* === 하단 문구: 타이트하게 전환하고, 펀더멘털에 기반한 플레이 === */}
        {cardBoxOpacity > 0.001 ? (
          <text
            x={960}
            y={950}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={48}
            fontWeight={700}
            fill="#FFD23F"
            opacity={cardBoxOpacity}
            style={{
              filter: "drop-shadow(0 0 18px rgba(255,210,63,0.6))",
            }}
          >
            타이트하게 전환하고, 펀더멘털에 기반한 플레이
          </text>
        ) : null}
      </svg>
    </div>
  );
};

const CompareBox: React.FC<{
  cx: number;
  y: number;
  label: string;
  body: string;
  accent: string;
  anim: { y: number; scale: number; opacity: number };
}> = ({ cx, y, label, body, accent, anim }) => {
  const x = cx - TOP_BOX_W / 2;
  return (
    <g
      opacity={anim.opacity}
      transform={`translate(${cx} ${y + TOP_BOX_H / 2}) scale(${anim.scale}) translate(${-cx} ${-(y + TOP_BOX_H / 2) + anim.y})`}
    >
      <rect
        x={x}
        y={y}
        width={TOP_BOX_W}
        height={TOP_BOX_H}
        rx={12}
        fill={BG_BOX}
        stroke={accent}
        strokeWidth={2}
      />
      <text
        x={cx}
        y={y + 50}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={36}
        fontWeight={800}
        fill={accent}
      >
        {label}
      </text>
      <text
        x={cx}
        y={y + 105}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={36}
        fontWeight={500}
        fill={NEUTRAL}
      >
        {body}
      </text>
    </g>
  );
};
