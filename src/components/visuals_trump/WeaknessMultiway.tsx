import React from "react";
import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { riseAndScale } from "../../utils/dynamics";
import type { VisualProps } from "./types";

interface MultiwayData {
  weaknessNum?: number;
  headsup?: { players: number; result: string };
  multiway?: { players: number; result: string };
  case?: { year: number; event: string; consequence: string };
}

// 단일 SVG 좌표계 = screen (1920×1080)
const SCREEN_W = 1920;
const SCREEN_H = 1080;
const SAFE_X = 80;
const SAFE_Y = 280;

// 색상
const HEADSUP_COLOR = "#22C55E";
const MULTIWAY_COLOR = "#FF3B3B";
const NEUTRAL = "#FFFFFF";
const BG_BOX = "#1A1F28";

// === 상단 섹션 (헤즈업 vs 멀티웨이) ===
const TOP_LABEL_Y = 440;
const ELLIPSE_CY = 600;
const SUBLABEL_Y = 740;
const HEADSUP_CX = 480;
const MULTIWAY_CX = 1440;
const VS_CX = 960;
const VS_Y = 600;

// === 하단 카드 박스 ===
const CARD_BOX_CX = 960;
const CARD_BOX_Y = 820;
const CARD_BOX_W = 1500;
const CARD_BOX_H = 180;
const CARD_BOX_X = CARD_BOX_CX - CARD_BOX_W / 2; // 210

const CARD_LEFT_CX = 510;
const DIVIDER_X = 780;
const CARD_RIGHT_CX = 1290;

// 박스 등장 타이밍 (21초 = 630프레임)
const CARD_BOX_START = 630;
const SHOCKWAVE_DURATION = 60;
const SHOCKWAVE_MAX_R = 800;

export const WeaknessMultiway: React.FC<VisualProps<MultiwayData>> = ({
  visualData,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headsup = visualData?.headsup;
  const multiway = visualData?.multiway;

  const easeOut = Easing.out(Easing.cubic);

  const leftAnim = riseAndScale(frame, 0, fps);
  const rightAnim = riseAndScale(frame, 28, fps);
  const vsOpacity = interpolate(frame, [16, 28], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 카드 박스 등장 (630프레임에 페이드인 + scale 0.9→1)
  const cardBoxOpacity = interpolate(
    frame,
    [CARD_BOX_START, CARD_BOX_START + 30],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeOut },
  );
  const cardBoxSpring = spring({
    frame: frame - CARD_BOX_START,
    fps,
    from: 0.9,
    to: 1,
    config: { damping: 14, mass: 0.7, stiffness: 150 },
  });

  // 박스 등장 시 충격파 (1회 발산, 60프레임)
  const swLocal = frame - CARD_BOX_START;
  const shockwaveActive = swLocal >= 0 && swLocal <= SHOCKWAVE_DURATION;
  const swT = shockwaveActive ? swLocal / SHOCKWAVE_DURATION : 0;
  const shockwaveR = swT * SHOCKWAVE_MAX_R;
  const shockwaveOp = shockwaveActive ? 0.6 * (1 - swT) : 0;

  // 빨간 펄스 글로우 (등장 완료 후, blur 16↔32, 주기 90)
  const pulseStart = CARD_BOX_START + 30;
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
        {/* === 상단: 헤즈업 === */}
        <Side
          color={HEADSUP_COLOR}
          label="헤즈업"
          result={headsup?.result ?? ""}
          players={headsup?.players ?? 2}
          cx={HEADSUP_CX}
          labelY={TOP_LABEL_Y}
          ellipseCy={ELLIPSE_CY}
          sublabelY={SUBLABEL_Y}
          tableStartFrame={8}
          frame={frame}
          anim={leftAnim}
        />

        {/* === VS === */}
        <text
          x={VS_CX}
          y={VS_Y}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={100}
          fontWeight={800}
          fill={NEUTRAL}
          letterSpacing="0.1em"
          opacity={vsOpacity}
        >
          VS
        </text>

        {/* === 상단: 멀티웨이 === */}
        <Side
          color={MULTIWAY_COLOR}
          label="멀티웨이"
          result={multiway?.result ?? ""}
          players={multiway?.players ?? 6}
          cx={MULTIWAY_CX}
          labelY={TOP_LABEL_Y}
          ellipseCy={ELLIPSE_CY}
          sublabelY={SUBLABEL_Y}
          tableStartFrame={36}
          frame={frame}
          anim={rightAnim}
        />

        {/* === 박스 등장 충격파 === */}
        {shockwaveOp > 0.001 ? (
          <circle
            cx={CARD_BOX_CX}
            cy={CARD_BOX_Y + CARD_BOX_H / 2}
            r={shockwaveR}
            fill="none"
            stroke={MULTIWAY_COLOR}
            strokeWidth={4}
            opacity={shockwaveOp}
          />
        ) : null}

        {/* === 하단 카드 박스 (630프레임부터 등장) === */}
        {cardBoxOpacity > 0.001 ? (
          <g
            opacity={cardBoxOpacity}
            transform={`translate(${CARD_BOX_CX} ${CARD_BOX_Y + CARD_BOX_H / 2}) scale(${cardBoxSpring}) translate(${-CARD_BOX_CX} ${-(CARD_BOX_Y + CARD_BOX_H / 2)})`}
            style={{
              filter: `drop-shadow(0 0 ${pulseGlow}px rgba(255,59,59,0.7))`,
            }}
          >
            <rect
              x={CARD_BOX_X}
              y={CARD_BOX_Y}
              width={CARD_BOX_W}
              height={CARD_BOX_H}
              rx={20}
              fill={BG_BOX}
              stroke={MULTIWAY_COLOR}
              strokeWidth={3}
            />

            {/* 좌측: 2025 + 전방위 관세 */}
            <text
              x={CARD_LEFT_CX}
              y={CARD_BOX_Y + 70}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize={72}
              fontWeight={800}
              fill={MULTIWAY_COLOR}
            >
              2025
            </text>
            <text
              x={CARD_LEFT_CX}
              y={CARD_BOX_Y + 130}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize={36}
              fontWeight={700}
              fill={NEUTRAL}
            >
              전방위 관세
            </text>

            {/* 세로 구분선 */}
            <line
              x1={DIVIDER_X}
              y1={CARD_BOX_Y + 30}
              x2={DIVIDER_X}
              y2={CARD_BOX_Y + CARD_BOX_H - 30}
              stroke={MULTIWAY_COLOR}
              strokeWidth={2}
              opacity={0.4}
            />

            {/* 우측: 한 줄 텍스트 */}
            <text
              x={CARD_RIGHT_CX}
              y={CARD_BOX_Y + CARD_BOX_H / 2}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize={44}
              fontWeight={700}
              fill={NEUTRAL}
            >
              상대국 모두가 보복 → 폴드 불가
            </text>
          </g>
        ) : null}
      </svg>
    </div>
  );
};

const Side: React.FC<{
  color: string;
  label: string;
  result: string;
  players: number;
  cx: number;
  labelY: number;
  ellipseCy: number;
  sublabelY: number;
  tableStartFrame: number;
  frame: number;
  anim: { y: number; scale: number; opacity: number };
}> = ({
  color,
  label,
  result,
  players,
  cx,
  labelY,
  ellipseCy,
  sublabelY,
  tableStartFrame,
  frame,
  anim,
}) => {
  const playerOpacity = (i: number) =>
    interpolate(
      frame,
      [tableStartFrame + i * 3, tableStartFrame + i * 3 + 10],
      [0, 1],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
    );

  return (
    <g
      opacity={anim.opacity}
      transform={`translate(${cx} ${ellipseCy}) scale(${anim.scale}) translate(${-cx} ${-ellipseCy + anim.y})`}
    >
      <text
        x={cx}
        y={labelY}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={72}
        fontWeight={800}
        fill={color}
        style={{ filter: `drop-shadow(0 0 18px ${color}66)` }}
      >
        {label}
      </text>

      <ellipse
        cx={cx}
        cy={ellipseCy}
        rx={170}
        ry={90}
        fill="#1c2238"
        stroke={color}
        strokeWidth={3}
        opacity={0.8}
      />
      {Array.from({ length: players }).map((_, i) => {
        const angle = (i / players) * Math.PI * 2 - Math.PI / 2;
        const x = cx + Math.cos(angle) * 165;
        const y = ellipseCy + Math.sin(angle) * 85;
        return (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={16}
            fill={color}
            opacity={playerOpacity(i)}
          />
        );
      })}
      <text
        x={cx}
        y={ellipseCy}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={88}
        fontWeight={800}
        fill={color}
        opacity={0.85}
      >
        {players}
      </text>

      <text
        x={cx}
        y={sublabelY}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={48}
        fontWeight={800}
        fill={color}
      >
        {result}
      </text>
    </g>
  );
};
