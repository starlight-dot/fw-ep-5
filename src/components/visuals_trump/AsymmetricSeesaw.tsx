import React from "react";
import {
  Easing,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { VisualProps } from "./types";

interface Side {
  country?: string;
  flag?: string;
  stake?: string;
  percent?: number;
}

interface AsymmetricSeesawData {
  side1?: Side;
  side2?: Side;
}

// 단일 SVG 좌표계 = screen (1920×1080).
const SCREEN_W = 1920;
const SCREEN_H = 1080;
const SAFE_X = 80;
const SAFE_Y = 280;

// 도넛 (직전 17% 버전 복구)
const CANADA_CX = 560;
const CANADA_CY = 600;
const CANADA_R = 140;
const CANADA_FLAG_R = 110;

const USA_CX = 1360;
const USA_CY = 600;
const USA_R = 240;
const USA_FLAG_R = 190;

const STROKE_W = 24;
const FILL_COLOR = "#FF3B3B";
const TRACK_COLOR = "#1c2238";
const FLAG_OVERLAY = "rgba(12,15,20,0.5)";

// 화살표
const ARROW_FROM_X = 700;
const ARROW_FROM_Y = 600;
const ARROW_TO_X = 1120;
const ARROW_TO_Y = 600;

// 타이밍 (30fps, 28초 = 840f)
const T_CANADA_IN: [number, number] = [0, 60];
const T_CANADA_COUNT: [number, number] = [60, 120];
const T_CANADA_LABEL: [number, number] = [120, 180];
const T_ARROW_DRAW: [number, number] = [180, 300];
const T_USA_IN: [number, number] = [300, 360];
const T_USA_COUNT: [number, number] = [360, 420];
const T_USA_LABEL: [number, number] = [420, 480];
const PULSE_START = 480;

export const AsymmetricSeesaw: React.FC<VisualProps<AsymmetricSeesawData>> = ({
  visualData,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const side1 = visualData?.side1;
  const side2 = visualData?.side2;
  const CANADA_PCT = side1?.percent ?? 70;
  const USA_PCT = 1; // 17 → 1 (호가 거의 안 차게)

  const easeOut = Easing.out(Easing.cubic);

  // ─ 캐나다 등장 ─
  const canadaOpacity = interpolate(frame, T_CANADA_IN, [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOut,
  });
  const canadaSpringV = spring({
    frame: frame - T_CANADA_IN[0],
    fps,
    config: { damping: 14, mass: 0.7, stiffness: 150 },
  });
  const canadaEntryScale = interpolate(canadaSpringV, [0, 1], [0.8, 1]);

  const canadaCount = Math.round(
    interpolate(frame, T_CANADA_COUNT, [0, CANADA_PCT], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: easeOut,
    }),
  );
  const canadaArc = interpolate(frame, T_CANADA_COUNT, [0, CANADA_PCT / 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOut,
  });

  // ─ 캐나다 라벨 페이드인 + 깜빡임 (480 이후) ─
  const canadaLabelOp = interpolate(frame, T_CANADA_LABEL, [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOut,
  });
  const canadaBlink =
    frame >= PULSE_START
      ? 0.85 + 0.15 * Math.cos(((frame - PULSE_START) * Math.PI * 2) / 60)
      : 1;
  const canadaLabelFinal = canadaLabelOp * canadaBlink;

  // ─ 캐나다 펄스 링 (480 이후, 주기 90) ─
  const pulseT =
    frame >= PULSE_START ? ((frame - PULSE_START) % 90) / 90 : 0;
  const pulseR = CANADA_R + (200 - CANADA_R) * pulseT;
  const pulseOp = frame >= PULSE_START ? 0.5 * (1 - pulseT) : 0;

  // ─ 화살표 ─
  const arrowProgress = interpolate(frame, T_ARROW_DRAW, [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOut,
  });
  // 흐름: dashoffset이 양의 방향으로 증가 (시각적 우→좌 흐름), 주기 60f, pattern 20
  const dashFlow = ((frame % 60) / 60) * 20;

  // ─ 미국 등장 ─
  const usaOpacity = interpolate(frame, T_USA_IN, [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOut,
  });
  const usaSpringV = spring({
    frame: frame - T_USA_IN[0],
    fps,
    config: { damping: 13, mass: 0.7, stiffness: 140 },
  });
  const usaEntryScale = interpolate(usaSpringV, [0, 1], [0.8, 1]);

  const usaCount = Math.round(
    interpolate(frame, T_USA_COUNT, [0, USA_PCT], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: easeOut,
    }),
  );
  const usaArc = interpolate(frame, T_USA_COUNT, [0, USA_PCT / 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOut,
  });
  const usaLabelOp = interpolate(frame, T_USA_LABEL, [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOut,
  });

  // ─ 미국 미세 펄스 (480 이후, 주기 60) ─
  const usaPulse =
    frame >= PULSE_START
      ? 1.01 + Math.sin(((frame - PULSE_START) * Math.PI * 2) / 60) * 0.01
      : 1;
  const usaScale = usaEntryScale * usaPulse;

  const canadaCirc = 2 * Math.PI * CANADA_R;
  const usaCirc = 2 * Math.PI * USA_R;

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
          <clipPath id="canada-flag-clip">
            <circle cx={CANADA_CX} cy={CANADA_CY} r={CANADA_FLAG_R} />
          </clipPath>
          <clipPath id="usa-flag-clip">
            <circle cx={USA_CX} cy={USA_CY} r={USA_FLAG_R} />
          </clipPath>
        </defs>

        {/* 캐나다 펄스 링 */}
        <circle
          cx={CANADA_CX}
          cy={CANADA_CY}
          r={pulseR}
          fill="none"
          stroke={FILL_COLOR}
          strokeWidth={4}
          opacity={pulseOp}
        />

        {/* 캐나다 그룹 */}
        <g
          opacity={canadaOpacity}
          transform={`translate(${CANADA_CX} ${CANADA_CY}) scale(${canadaEntryScale}) translate(${-CANADA_CX} ${-CANADA_CY})`}
        >
          <circle
            cx={CANADA_CX}
            cy={CANADA_CY}
            r={CANADA_R}
            fill="none"
            stroke={TRACK_COLOR}
            strokeWidth={STROKE_W}
          />
          <circle
            cx={CANADA_CX}
            cy={CANADA_CY}
            r={CANADA_R}
            fill="none"
            stroke={FILL_COLOR}
            strokeWidth={STROKE_W}
            strokeLinecap="round"
            strokeDasharray={canadaCirc}
            strokeDashoffset={canadaCirc * (1 - canadaArc)}
            transform={`rotate(-90 ${CANADA_CX} ${CANADA_CY})`}
            style={{ filter: "drop-shadow(0 0 12px rgba(255,59,59,0.45))" }}
          />
          <image
            href={staticFile("trump/canada.png")}
            x={CANADA_CX - CANADA_FLAG_R}
            y={CANADA_CY - CANADA_FLAG_R}
            width={CANADA_FLAG_R * 2}
            height={CANADA_FLAG_R * 2}
            clipPath="url(#canada-flag-clip)"
            preserveAspectRatio="xMidYMid slice"
          />
          <circle
            cx={CANADA_CX}
            cy={CANADA_CY}
            r={CANADA_FLAG_R}
            fill={FLAG_OVERLAY}
          />
          <text
            x={CANADA_CX}
            y={CANADA_CY}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={88}
            fontWeight={700}
            fill="#FFFFFF"
          >
            {canadaCount}%
          </text>
        </g>

        {/* 좌측 하단 라벨 "숏스택" + 부라벨 "(캐나다)" */}
        <text
          x={CANADA_CX}
          y={800}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={56}
          fontWeight={700}
          fill="#FFFFFF"
          opacity={canadaLabelFinal}
        >
          숏스택
        </text>
        <text
          x={CANADA_CX}
          y={850}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={32}
          fontWeight={500}
          fill="#888780"
          opacity={canadaLabelFinal}
        >
          (캐나다)
        </text>

        {/* 화살표 */}
        <ArrowSvg
          x1={ARROW_FROM_X}
          y1={ARROW_FROM_Y}
          x2={ARROW_TO_X}
          y2={ARROW_TO_Y}
          progress={arrowProgress}
          dashFlow={dashFlow}
        />
        {/* 화살표 라벨 */}
        <text
          x={(ARROW_FROM_X + ARROW_TO_X) / 2}
          y={550}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={44}
          fontWeight={600}
          fill="#B4B2A9"
          opacity={arrowProgress}
        >
          70% 의존
        </text>

        {/* 미국 그룹 */}
        <g
          opacity={usaOpacity}
          transform={`translate(${USA_CX} ${USA_CY}) scale(${usaScale}) translate(${-USA_CX} ${-USA_CY})`}
        >
          <circle
            cx={USA_CX}
            cy={USA_CY}
            r={USA_R}
            fill="none"
            stroke={TRACK_COLOR}
            strokeWidth={STROKE_W}
          />
          <circle
            cx={USA_CX}
            cy={USA_CY}
            r={USA_R}
            fill="none"
            stroke="#4A90E2"
            strokeWidth={STROKE_W}
            strokeLinecap="round"
            strokeDasharray={usaCirc}
            strokeDashoffset={usaCirc * (1 - usaArc)}
            transform={`rotate(-90 ${USA_CX} ${USA_CY})`}
            style={{ filter: "drop-shadow(0 0 16px rgba(74,144,226,0.55))" }}
          />
          <image
            href={staticFile("trump/usa.png")}
            x={USA_CX - USA_FLAG_R}
            y={USA_CY - USA_FLAG_R}
            width={USA_FLAG_R * 2}
            height={USA_FLAG_R * 2}
            clipPath="url(#usa-flag-clip)"
            preserveAspectRatio="xMidYMid slice"
          />
          <circle
            cx={USA_CX}
            cy={USA_CY}
            r={USA_FLAG_R}
            fill={FLAG_OVERLAY}
          />
          <text
            x={USA_CX}
            y={USA_CY}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={140}
            fontWeight={700}
            fill="#FFFFFF"
          >
            {usaCount}%
          </text>
        </g>

        {/* 우측 하단 라벨 "빅스택" + 부라벨 "(트럼프)" */}
        <text
          x={USA_CX}
          y={900}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={56}
          fontWeight={700}
          fill="#FFFFFF"
          opacity={usaLabelOp}
        >
          빅스택
        </text>
        <text
          x={USA_CX}
          y={950}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={32}
          fontWeight={500}
          fill="#888780"
          opacity={usaLabelOp}
        >
          (트럼프)
        </text>
      </svg>
    </div>
  );
};

const ArrowSvg: React.FC<{
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  progress: number;
  dashFlow: number;
}> = ({ x1, y1, x2, y2, progress, dashFlow }) => {
  const HEAD_LEN = 32;
  const HEAD_W = 20;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  const ux = dx / len;
  const uy = dy / len;
  const tipX = x2;
  const tipY = y2;
  const curX = x1 + (tipX - x1) * progress;
  const curY = y1 + (tipY - y1) * progress;

  const hbx = tipX - ux * HEAD_LEN;
  const hby = tipY - uy * HEAD_LEN;
  const px = -uy;
  const py = ux;
  const headPoints = [
    `${tipX},${tipY}`,
    `${hbx + (px * HEAD_W) / 2},${hby + (py * HEAD_W) / 2}`,
    `${hbx - (px * HEAD_W) / 2},${hby - (py * HEAD_W) / 2}`,
  ].join(" ");

  return (
    <g style={{ filter: "drop-shadow(0 0 12px rgba(255,59,59,0.7))" }}>
      <line
        x1={x1}
        y1={y1}
        x2={curX}
        y2={curY}
        stroke="#FF3B3B"
        strokeWidth={8}
        strokeLinecap="round"
        strokeDasharray="12 8"
        strokeDashoffset={dashFlow}
      />
      {progress > 0.92 ? (
        <polygon points={headPoints} fill="#FF3B3B" />
      ) : null}
    </g>
  );
};
