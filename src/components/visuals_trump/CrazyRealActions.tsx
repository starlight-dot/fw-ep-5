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

interface CrazyRealActionsData {
  pokerExample?: { hand?: string; action?: string; effect?: string };
  trumpExample?: { claim?: string; reaction?: string; thought?: string };
  realActions?: string[];
  principle?: string;
}

// 단일 SVG 좌표계 = screen (1920×1080)
const SCREEN_W = 1920;
const SCREEN_H = 1080;
const SAFE_X = 80;
const SAFE_Y = 280;

const FILL = "#FF3B3B";
const ORANGE = "#FFA500";
const NEUTRAL = "#B4B2A9";
const MUTED = "#888780";
const BG_BOX = "#1A1F28";

// 스테이지 (30fps) — Stage 3 제거, Stage 4는 끝까지 유지
const S1_END = 450; // 300 → 450 (72o 카드 더 오래 유지)
const S2_END = 720; // 600 → 720
const S4_START = 720;

function fadeRange(
  frame: number,
  fInStart: number,
  fInEnd: number,
  fOutStart: number,
  fOutEnd: number,
): number {
  return interpolate(
    frame,
    [fInStart, fInEnd, fOutStart, fOutEnd],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
}

export const CrazyRealActions: React.FC<VisualProps<CrazyRealActionsData>> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const s1Op = fadeRange(frame, -30, 0, S1_END - 30, S1_END);
  const s2Op = fadeRange(frame, S1_END - 30, S1_END, S2_END - 30, S2_END);
  // Stage 4: 페이드인만, 끝까지 유지 (페이드아웃 없음)
  const s4Op = interpolate(
    frame,
    [S2_END - 30, S2_END],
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
          <clipPath id="greenland-clip">
            <circle cx={570} cy={620} r={240} />
          </clipPath>
        </defs>

        {s1Op > 0.001 ? (
          <PokerStage frame={frame} fps={fps} opacity={s1Op} />
        ) : null}
        {s2Op > 0.001 ? <GreenlandStage frame={frame} opacity={s2Op} /> : null}
        {s4Op > 0.001 ? (
          <EvidenceStage frame={frame} fps={fps} opacity={s4Op} />
        ) : null}
      </svg>
    </div>
  );
};

// ───── STAGE 1: 포커 비유 (7-2 offsuit) ─────
const PokerStage: React.FC<{
  frame: number;
  fps: number;
  opacity: number;
}> = ({ frame, fps, opacity }) => {
  const slideProgress = interpolate(frame, [0, 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const leftCardX = interpolate(slideProgress, [0, 1], [-300, 820]);
  const rightCardX = interpolate(slideProgress, [0, 1], [2220, 1100]);

  // 카드 뒤집힘 애니메이션 (185~215, scaleX 1→0→1)
  const flipProgress = interpolate(frame, [185, 215], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const showFace = flipProgress >= 0.5;
  const flipScaleX =
    flipProgress < 0.5
      ? 1 - flipProgress * 2
      : (flipProgress - 0.5) * 2;
  const faceUp = frame >= 200;

  const stampSpring = spring({
    frame: frame - 200,
    fps,
    from: 3,
    to: 1,
    config: { damping: 6, mass: 0.4, stiffness: 220 },
  });
  const stampOpacity = interpolate(frame, [200, 212], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // 쾅쾅 임팩트: 도장 찍힌 직후 흔들림 (sin 감쇠)
  const stampImpactShake =
    frame >= 200 && frame < 218
      ? Math.sin((frame - 200) * 2) * (1 - (frame - 200) / 18) * 6
      : 0;

  const resultTextOp = interpolate(frame, [270, 310], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <g opacity={opacity}>
      {/* 캡션 */}
      <text
        x={960}
        y={400}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={44}
        fontWeight={700}
        fill={FILL}
      >
        72o 올인 + 쇼다운
      </text>

      {/* 카드 2장 (뒤집힘 애니메이션) */}
      <g>
        <PokerCard
          x={leftCardX}
          y={620}
          rotation={-8}
          rank="7"
          suit="♣"
          suitColor="#0a0a0a"
          flipScaleX={flipScaleX}
          showFace={showFace}
        />
        <PokerCard
          x={rightCardX}
          y={620}
          rotation={8}
          rank="2"
          suit="♦"
          suitColor={FILL}
          flipScaleX={flipScaleX}
          showFace={showFace}
        />
      </g>

      {/* BLUFF SHOWN 도장 (확대 + 쾅쾅, 노란색) */}
      {faceUp ? (
        <g
          transform={`translate(960 620) rotate(${-5 + stampImpactShake}) scale(${stampSpring})`}
          opacity={stampOpacity}
        >
          <rect
            x={-380}
            y={-80}
            width={760}
            height={160}
            rx={10}
            fill="none"
            stroke="#FFD23F"
            strokeWidth={8}
          />
          <text
            x={0}
            y={0}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={88}
            fontWeight={800}
            fill="#FFD23F"
            letterSpacing="0.05em"
          >
            BLUFF SHOWN
          </text>
        </g>
      ) : null}

      {/* 결과 텍스트 (카드 하단, 확대) */}
      <text
        x={960}
        y={920}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={72}
        fontWeight={700}
        fill="#FFFFFF"
        opacity={resultTextOp}
      >
        이후 10번의 밸류벳 → 콜
      </text>
    </g>
  );
};

const PokerCard: React.FC<{
  x: number;
  y: number;
  rotation: number;
  rank: string;
  suit: string;
  suitColor: string;
  flipScaleX: number;
  showFace: boolean;
}> = ({ x, y, rotation, rank, suit, suitColor, flipScaleX, showFace }) => {
  const W = 240;
  const H = 336;
  return (
    <g
      transform={`translate(${x} ${y}) rotate(${rotation}) scale(${flipScaleX} 1)`}
    >
      {/* face */}
      <g style={{ visibility: showFace ? "visible" : "hidden" }}>
        <rect
          x={-W / 2}
          y={-H / 2}
          width={W}
          height={H}
          rx={16}
          fill="#FFFFFF"
          stroke="#444"
          strokeWidth={2}
        />
        <text
          x={-W / 2 + 24}
          y={-H / 2 + 56}
          fontSize={56}
          fontWeight={800}
          fill={suitColor}
          dominantBaseline="middle"
        >
          {rank}
        </text>
        <text
          x={-W / 2 + 24}
          y={-H / 2 + 110}
          fontSize={48}
          fill={suitColor}
          dominantBaseline="middle"
        >
          {suit}
        </text>
        <text
          x={0}
          y={0}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={140}
          fontWeight={800}
          fill={suitColor}
        >
          {suit}
        </text>
      </g>
      {/* back */}
      <g style={{ visibility: showFace ? "hidden" : "visible" }}>
        <rect
          x={-W / 2}
          y={-H / 2}
          width={W}
          height={H}
          rx={16}
          fill="#1c2238"
          stroke={FILL}
          strokeWidth={3}
        />
        <rect
          x={-W / 2 + 16}
          y={-H / 2 + 16}
          width={W - 32}
          height={H - 32}
          rx={10}
          fill="none"
          stroke="rgba(255,59,59,0.35)"
          strokeWidth={2}
        />
        <rect
          x={-W / 2 + 32}
          y={-H / 2 + 32}
          width={W - 64}
          height={H - 64}
          rx={6}
          fill="rgba(255,59,59,0.08)"
        />
      </g>
    </g>
  );
};

// ───── STAGE 2: 그린란드 ─────
const GreenlandStage: React.FC<{ frame: number; opacity: number }> = ({
  frame,
  opacity,
}) => {
  const localFrame = frame - 300;

  const q1 = Math.sin((localFrame * Math.PI * 2) / 50) * 8;
  const q2 = Math.sin((localFrame * Math.PI * 2) / 50 + Math.PI / 1.5) * 8;
  const q3 = Math.sin((localFrame * Math.PI * 2) / 50 + Math.PI) * 8;

  return (
    <g opacity={opacity}>
      {/* 그린란드 이미지 */}
      <image
        href={staticFile("trump/그린란드.png")}
        x={330}
        y={380}
        width={480}
        height={480}
        clipPath="url(#greenland-clip)"
        preserveAspectRatio="xMidYMid slice"
      />
      <circle
        cx={570}
        cy={620}
        r={240}
        fill="none"
        stroke={FILL}
        strokeWidth={4}
        style={{ filter: "drop-shadow(0 0 16px rgba(255,59,59,0.4))" }}
      />

      {/* 인용구 */}
      <text
        x={1300}
        y={580}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={72}
        fontWeight={800}
        fill={FILL}
        style={{ filter: "drop-shadow(0 0 18px rgba(255,59,59,0.65))" }}
      >
        그린란드를 사겠다
      </text>
      <text
        x={1300}
        y={660}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={32}
        fontWeight={500}
        fill={MUTED}
      >
        — 트럼프, 2019
      </text>

      {/* ? 3개 */}
      <text
        x={1010}
        y={490 + q1}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={48}
        fontWeight={700}
        fill={NEUTRAL}
      >
        ?
      </text>
      <text
        x={1230}
        y={420 + q2}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={48}
        fontWeight={700}
        fill={NEUTRAL}
      >
        ?
      </text>
      <text
        x={1560}
        y={470 + q3}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={48}
        fontWeight={700}
        fill={NEUTRAL}
      >
        ?
      </text>

    </g>
  );
};

// ───── STAGE 3: 조건 강조 ─────
const ConditionStage: React.FC<{ frame: number; opacity: number }> = ({
  frame,
  opacity,
}) => {
  const topOp = interpolate(frame, [620, 650], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const bigOp = interpolate(frame, [650, 690], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const lineProgress = interpolate(frame, [690, 720], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const bottomOp = interpolate(frame, [720, 750], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const LINE_W = 600;
  const LINE_X1 = 960 - LINE_W / 2;
  const LINE_X2_FULL = 960 + LINE_W / 2;
  const LINE_X2 = LINE_X1 + LINE_W * lineProgress;

  return (
    <g opacity={opacity}>
      <text
        x={960}
        y={460}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={56}
        fontWeight={500}
        fill={NEUTRAL}
        opacity={topOp}
      >
        가끔은
      </text>

      <text
        x={960}
        y={620}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={120}
        fontWeight={800}
        fill={FILL}
        opacity={bigOp}
        style={{ filter: "drop-shadow(0 0 28px rgba(255,59,59,0.7))" }}
      >
        진짜로 해야 한다
      </text>

      {/* 가로선 (배경 + 진행 라인) */}
      <line
        x1={LINE_X1}
        y1={720}
        x2={LINE_X2_FULL}
        y2={720}
        stroke="rgba(255,59,59,0.15)"
        strokeWidth={4}
      />
      <line
        x1={LINE_X1}
        y1={720}
        x2={LINE_X2}
        y2={720}
        stroke={FILL}
        strokeWidth={4}
        strokeLinecap="round"
        style={{ filter: "drop-shadow(0 0 8px rgba(255,59,59,0.6))" }}
      />

      <text
        x={960}
        y={820}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={40}
        fontWeight={500}
        fill="#FFFFFF"
        opacity={bottomOp}
      >
        그래야 블러프가 통한다
      </text>
    </g>
  );
};

// ───── STAGE 4: 실행 증거 3박스 ─────
const EvidenceStage: React.FC<{
  frame: number;
  fps: number;
  opacity: number;
}> = ({ frame, fps, opacity }) => {
  const captionOp = interpolate(frame, [740, 770], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // 하단 문구는 나중에 (TTS "가끔은, 진짜로 해야 합니다" 즈음)
  const bottomMsgOp = interpolate(frame, [990, 1030], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const boxes = [
    { x: 90, title: "관세 부과", date: "2018, 2025", delay: 0 },
    { x: 690, title: "파리협약 탈퇴", date: "2017", delay: 30 },
    { x: 1290, title: "예루살렘 대사관", date: "2018", delay: 60 },
  ];

  return (
    <g opacity={opacity}>
      {/* 상단 타이틀: "그리고 트럼프는 실제로 실행했다" */}
      <text
        x={960}
        y={160}
        textAnchor="middle"
        dominantBaseline="hanging"
        fontSize={88}
        fontWeight={800}
        fill="#FFFFFF"
        opacity={captionOp}
      >
        그리고 트럼프는 실제로 실행했다
      </text>
      {/* 하단: "때로는 진짜로 해야 통한다" (TTS 시점에 등장) */}
      <text
        x={960}
        y={940}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={88}
        fontWeight={800}
        fill="#FFD23F"
        opacity={bottomMsgOp}
      >
        때로는 진짜로 해야 통한다
      </text>

      {boxes.map((b, i) => (
        <EvidenceBox
          key={i}
          x={b.x}
          title={b.title}
          date={b.date}
          startFrame={770 + b.delay}
          fps={fps}
          frame={frame}
        />
      ))}
    </g>
  );
};

const EvidenceBox: React.FC<{
  x: number;
  title: string;
  date: string;
  startFrame: number;
  fps: number;
  frame: number;
}> = ({ x, title, date, startFrame, fps, frame }) => {
  const BOX_W = 540;
  const BOX_H = 340;
  const BOX_Y = 380;

  const opacity = interpolate(frame, [startFrame, startFrame + 25], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const slideY = interpolate(frame, [startFrame, startFrame + 25], [30, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const stampStart = startFrame + 10;
  // 쾅쾅 임팩트: 스케일 3 → 1 (더 큰 초기 크기)
  const stampSpring = spring({
    frame: frame - stampStart,
    fps,
    from: 3,
    to: 1,
    config: { damping: 6, mass: 0.4, stiffness: 220 },
  });
  const stampOp = interpolate(frame, [stampStart, stampStart + 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // 도장 흔들림 (찍힌 직후 sin 감쇠)
  const stampShake =
    frame >= stampStart && frame < stampStart + 18
      ? Math.sin((frame - stampStart) * 2) * (1 - (frame - stampStart) / 18) * 6
      : 0;

  // 박스도 도장 임팩트에 맞춰 살짝 흔들림
  const boxShakeY =
    frame >= stampStart && frame < stampStart + 14
      ? Math.cos((frame - stampStart) * 2.2) *
        (1 - (frame - stampStart) / 14) *
        4
      : 0;

  // EXECUTED 도장 위치 (박스 안쪽 우상단)
  const STAMP_CX = x + BOX_W - 150;
  const STAMP_CY = BOX_Y + 70;

  return (
    <g opacity={opacity} transform={`translate(0 ${slideY + boxShakeY})`}>
      <rect
        x={x}
        y={BOX_Y}
        width={BOX_W}
        height={BOX_H}
        rx={20}
        fill={BG_BOX}
        stroke="#FFD23F"
        strokeWidth={3}
      />
      <text
        x={x + BOX_W / 2}
        y={BOX_Y + BOX_H / 2 - 20}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={52}
        fontWeight={800}
        fill="#FFFFFF"
      >
        {title}
      </text>
      <text
        x={x + BOX_W / 2}
        y={BOX_Y + BOX_H / 2 + 60}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={32}
        fontWeight={500}
        fill={MUTED}
      >
        {date}
      </text>
      {/* EXECUTED 도장 (확대 + 쾅쾅) */}
      <g
        transform={`translate(${STAMP_CX} ${STAMP_CY}) rotate(${-10 + stampShake}) scale(${stampSpring})`}
        opacity={stampOp}
      >
        <rect
          x={-110}
          y={-32}
          width={220}
          height={64}
          rx={6}
          fill="none"
          stroke="#FFD23F"
          strokeWidth={4}
        />
        <text
          x={0}
          y={0}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={36}
          fontWeight={800}
          fill="#FFD23F"
          letterSpacing="0.12em"
        >
          EXECUTED
        </text>
      </g>
    </g>
  );
};
