import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../../Root";
import { MosesChoice } from "../MosesChoice";
import { getMultiCrossfade } from "./phaseHelper";

interface MosesQuestionCombinedProps {
  visualData: {
    question: string;
    left: { label: string; subtext?: string };
    right: { label: string; subtext?: string };
    selected: "left" | "right";
    message: { text: string; sub?: string };
    phaseSplits?: [number, number];
  };
  accentColor: string;
  audioDurationSec?: number;
}

export const MosesQuestionCombined: React.FC<MosesQuestionCombinedProps> = ({
  visualData,
  accentColor,
  audioDurationSec,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const totalFrames = Math.ceil((audioDurationSec ?? 28) * fps);
  const [r1, r2] = visualData.phaseSplits ?? [0.38, 0.75];
  const split1 = Math.floor(r1 * totalFrames);
  const split2 = Math.floor(r2 * totalFrames);
  const [p1Op, p2Op, p3Op] = getMultiCrossfade(frame, [split1, split2], 8);

  return (
    <AbsoluteFill>
      {/* Phase 1: Choice */}
      <AbsoluteFill style={{ opacity: p1Op }}>
        <ChoicePhase
          question={visualData.question}
          left={visualData.left}
          right={visualData.right}
          selected={visualData.selected}
          accentColor={accentColor}
        />
      </AbsoluteFill>

      {/* Phase 2: Path transformation */}
      <AbsoluteFill style={{ opacity: p2Op }}>
        <PathPhase
          frame={frame - split1}
          totalLocalFrames={split2 - split1}
          accentColor={accentColor}
        />
      </AbsoluteFill>

      {/* Phase 3: Core message */}
      <AbsoluteFill style={{ opacity: p3Op }}>
        <MessagePhase
          frame={frame - split2}
          message={visualData.message}
          accentColor={accentColor}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const ChoicePhase: React.FC<{
  question: string;
  left: { label: string; subtext?: string };
  right: { label: string; subtext?: string };
  selected: "left" | "right";
  accentColor: string;
}> = ({ question, left, right, selected, accentColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const qP = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 80, mass: 1 },
  });
  const qOp = interpolate(qP, [0, 1], [0, 1]);
  const qY = interpolate(qP, [0, 1], [16, 0]);

  return (
    <AbsoluteFill
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "40px 40px 20px",
        gap: 24,
      }}
    >
      <div
        style={{
          fontFamily,
          fontSize: 52,
          fontWeight: 800,
          color: "#ffffff",
          textAlign: "center",
          letterSpacing: "-0.02em",
          whiteSpace: "pre-line",
          opacity: qOp,
          transform: `translateY(${qY}px)`,
          textShadow: `0 0 30px ${accentColor}55`,
          lineHeight: 1.3,
        }}
      >
        {question}
      </div>
      <div style={{ flex: 1, width: "100%", minHeight: 480 }}>
        <MosesChoice
          visualData={{ left, right, selected }}
          accentColor={accentColor}
          startFrame={0}
        />
      </div>
    </AbsoluteFill>
  );
};

const PathPhase: React.FC<{
  frame: number;
  totalLocalFrames: number;
  accentColor: string;
}> = ({ frame, totalLocalFrames, accentColor }) => {
  // Phase 2 타이밍:
  //  0~25%: 라벨 + 직선 경로 등장
  //  25~65%: 직선 유지
  //  65~100%: 직선 dim, 구불구불 경로 등장 + 물음표
  const morphAt = Math.floor(totalLocalFrames * 0.65);

  const labelP = spring({
    frame: frame - 4,
    fps: 30,
    config: { damping: 14, stiffness: 90, mass: 1 },
  });
  const labelOp = interpolate(labelP, [0, 1], [0, 1]);

  // Straight path draw (0 ~ 40 frames)
  const STRAIGHT_LEN = 950;
  const straightOffset = interpolate(
    frame,
    [10, 50],
    [STRAIGHT_LEN, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  // Straight path dim at morph
  const straightOpacity = interpolate(
    frame,
    [morphAt - 6, morphAt + 16],
    [1, 0.2],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  // Wiggly path appears
  const WIGGLY_LEN = 1300;
  const wigglyOffset = interpolate(
    frame,
    [morphAt, morphAt + 40],
    [WIGGLY_LEN, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  // Question marks
  const questionPositions = [
    { x: 340, y: 130, delay: morphAt + 20, size: 52 },
    { x: 560, y: 280, delay: morphAt + 30, size: 42 },
    { x: 780, y: 150, delay: morphAt + 40, size: 58 },
    { x: 460, y: 70, delay: morphAt + 50, size: 36 },
  ];

  return (
    <AbsoluteFill
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "40px",
      }}
    >
      <div style={{ position: "relative", width: 1200, height: 400 }}>
        <svg
          viewBox="0 0 1200 400"
          width="1200"
          height="400"
          style={{ position: "absolute", top: 0, left: 0 }}
        >
          {/* Egypt landmark */}
          <g transform="translate(100, 200)" opacity={labelOp}>
            <circle
              r="46"
              fill="rgba(239,68,68,0.14)"
              stroke="#ef4444"
              strokeWidth="3"
            />
            <text
              x="0"
              y="12"
              fontSize="44"
              textAnchor="middle"
              fontFamily="sans-serif"
            >
              🏛️
            </text>
          </g>
          {/* Canaan landmark */}
          <g transform="translate(1100, 200)" opacity={labelOp}>
            <circle
              r="46"
              fill={`${accentColor}22`}
              stroke={accentColor}
              strokeWidth="3"
              style={{ filter: `drop-shadow(0 0 12px ${accentColor}66)` }}
            />
            <text
              x="0"
              y="14"
              fontSize="44"
              textAnchor="middle"
              fontFamily="sans-serif"
            >
              🌅
            </text>
          </g>

          {/* Straight path */}
          <line
            x1="150"
            y1="200"
            x2="1050"
            y2="200"
            stroke={accentColor}
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={STRAIGHT_LEN}
            strokeDashoffset={straightOffset}
            opacity={straightOpacity}
            style={{ filter: `drop-shadow(0 0 8px ${accentColor}66)` }}
          />
          {/* Arrow head (straight) */}
          <polygon
            points="1050,200 1030,190 1030,210"
            fill={accentColor}
            opacity={straightOpacity * interpolate(frame, [45, 55], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })}
          />

          {/* Wiggly path */}
          <path
            d="M 150 200 C 240 80, 320 320, 430 200 S 600 60, 720 220 S 900 320, 1000 180 L 1050 200"
            fill="none"
            stroke={accentColor}
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={WIGGLY_LEN}
            strokeDashoffset={wigglyOffset}
            style={{ filter: `drop-shadow(0 0 12px ${accentColor}88)` }}
          />

          {/* Question marks */}
          {questionPositions.map((q, i) => {
            const qP = spring({
              frame: frame - q.delay,
              fps: 30,
              config: { damping: 10, stiffness: 120, mass: 0.9 },
            });
            const op = interpolate(qP, [0, 1], [0, 0.85]);
            const scale = interpolate(qP, [0, 1], [0.3, 1]);
            return (
              <text
                key={i}
                x={q.x}
                y={q.y}
                fontSize={q.size}
                fontWeight="900"
                fill="#ef4444"
                textAnchor="middle"
                fontFamily="sans-serif"
                opacity={op}
                transform={`scale(${scale}) translate(${(q.x * (1 - scale)) / scale},${(q.y * (1 - scale)) / scale})`}
                style={{
                  filter: "drop-shadow(0 0 8px rgba(239,68,68,0.6))",
                  transformOrigin: `${q.x}px ${q.y}px`,
                }}
              >
                ?
              </text>
            );
          })}
        </svg>

        {/* Bottom labels */}
        <div
          style={{
            position: "absolute",
            bottom: -20,
            left: 54,
            fontFamily,
            fontSize: 28,
            fontWeight: 800,
            color: "#ef4444",
            opacity: labelOp,
            letterSpacing: "-0.01em",
            textShadow: "0 2px 8px rgba(0,0,0,0.5)",
          }}
        >
          이집트
        </div>
        <div
          style={{
            position: "absolute",
            bottom: -20,
            right: 54,
            fontFamily,
            fontSize: 28,
            fontWeight: 800,
            color: accentColor,
            opacity: labelOp,
            letterSpacing: "-0.01em",
            textShadow: `0 0 12px ${accentColor}66`,
          }}
        >
          가나안
        </div>

        {/* Caption under the path */}
        <div
          style={{
            position: "absolute",
            bottom: -90,
            left: 0,
            right: 0,
            fontFamily,
            fontSize: 32,
            fontWeight: 600,
            color: "rgba(255,255,255,0.85)",
            textAlign: "center",
            opacity: interpolate(
              frame,
              [morphAt + 30, morphAt + 60],
              [0, 1],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
            ),
            letterSpacing: "-0.02em",
            textShadow: "0 2px 10px rgba(0,0,0,0.5)",
          }}
        >
          실제로는 <span style={{ color: "#ef4444", fontWeight: 900 }}>전혀 그렇지 않았을지도</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const MessagePhase: React.FC<{
  frame: number;
  message: { text: string; sub?: string };
  accentColor: string;
}> = ({ frame, message, accentColor }) => {
  const fps = 30;

  const subP = spring({
    frame: frame - 5,
    fps,
    config: { damping: 14, stiffness: 80, mass: 1 },
  });
  const subOp = interpolate(subP, [0, 1], [0, 1]);
  const strikeW = interpolate(
    frame,
    [25, 55],
    [0, 100],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  const mainP = spring({
    frame: frame - 45,
    fps,
    config: { damping: 12, stiffness: 70, mass: 1.2 },
  });
  const mainOp = interpolate(mainP, [0, 1], [0, 1]);
  const mainScale = interpolate(mainP, [0, 1], [0.85, 1]);

  const underlineW = interpolate(
    frame,
    [85, 120],
    [0, 100],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <AbsoluteFill
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 80px",
        position: "relative",
      }}
    >
      <div
        style={{
          position: "absolute",
          width: 900,
          height: 900,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${accentColor}15, transparent)`,
          filter: "blur(90px)",
          zIndex: 0,
        }}
      />

      {/* Crossed-out sub */}
      {message.sub && (
        <div
          style={{
            position: "relative",
            display: "inline-block",
            marginBottom: 36,
            opacity: subOp,
            zIndex: 1,
          }}
        >
          <div
            style={{
              fontFamily,
              fontSize: 44,
              fontWeight: 600,
              color: "rgba(255,255,255,0.45)",
              letterSpacing: "-0.01em",
              textAlign: "center",
              padding: "0 12px",
            }}
          >
            {message.sub}
          </div>
          <div
            style={{
              position: "absolute",
              top: "52%",
              left: "0%",
              width: `${strikeW}%`,
              height: 4,
              background: "#ef4444",
              borderRadius: 2,
              boxShadow: "0 0 10px rgba(239,68,68,0.6)",
            }}
          />
        </div>
      )}

      <div
        style={{
          fontFamily,
          fontSize: 90,
          fontWeight: 900,
          color: accentColor,
          textAlign: "center",
          lineHeight: 1.25,
          letterSpacing: "-0.02em",
          whiteSpace: "pre-line",
          opacity: mainOp,
          transform: `scale(${mainScale})`,
          textShadow: `0 0 40px ${accentColor}88, 0 0 100px ${accentColor}44`,
          zIndex: 1,
        }}
      >
        {message.text}
      </div>

      <div
        style={{
          marginTop: 30,
          width: `${underlineW}%`,
          maxWidth: 600,
          height: 6,
          background: `linear-gradient(90deg, ${accentColor}00, ${accentColor}, ${accentColor}00)`,
          borderRadius: 3,
          zIndex: 1,
        }}
      />
    </AbsoluteFill>
  );
};
