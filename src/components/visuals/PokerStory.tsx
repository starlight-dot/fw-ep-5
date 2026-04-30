import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
  staticFile,
} from "remotion";
import { fontFamily } from "../../Root";

const GOLD = "#e8b84a";
const LINE_X = 960;
const MARKER_SIZE = 18;
const IMG = 160;
const GAP_FROM_LINE = 40;

const STEPS = [
  { image: "72o.webp", tag: "지루함", label: "세 바퀴 폴드", color: "#60a5fa", top: 100, onLeft: true },
  { image: "poker_impulse.jpg", tag: "충동", label: "약한 핸드 참여", color: "#f59e0b", top: 270, onLeft: false },
  { image: "poker_pot.jpg", tag: "압박", label: "팟커밋", color: "#f97316", top: 440, onLeft: true },
  { image: "allin.avif", tag: "올인", label: "스택 전멸", color: "#ef4444", top: 610, onLeft: false },
];

interface PokerStoryProps {
  visualData: any;
  accentColor: string;
}

export const PokerStory: React.FC<PokerStoryProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const STEP_FRAMES = [33, 213, 393, 513]; // 44초, 50초, 56초, 1:00
  const OUTRO_START = 873; // 1:12 in video

  const stepProgs = STEPS.map((_, i) =>
    spring({ frame: frame - STEP_FRAMES[i], fps, config: { damping: 12, stiffness: 60, mass: 1 } }),
  );

  // Outro overlay (30 frames fade) + text (50 frames fade after overlay)
  const overlayOpacity = interpolate(frame, [OUTRO_START, OUTRO_START + 30], [0, 0.85], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const outroTextOpacity = interpolate(frame, [OUTRO_START + 30, OUTRO_START + 80], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const outroTextY = interpolate(frame, [OUTRO_START + 30, OUTRO_START + 80], [20, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const lineProg = spring({
    frame: frame - (STEP_FRAMES[0] + 10),
    fps,
    config: { damping: 20, stiffness: 30, mass: 1.5 },
  });

  const lineTop = STEPS[0].top + IMG / 2;
  const lineBottom = STEPS[STEPS.length - 1].top + IMG / 2;

  return (
    <AbsoluteFill>
      {/* Vertical gold line */}
      <div
        style={{
          position: "absolute",
          left: LINE_X - 2,
          top: lineTop,
          width: 4,
          height: interpolate(lineProg, [0, 1], [0, lineBottom - lineTop]),
          background: GOLD,
          boxShadow: `0 0 12px ${GOLD}44`,
        }}
      />

      {STEPS.map((step, i) => {
        const p = stepProgs[i];
        const isLast = i === STEPS.length - 1;
        const markerY = step.top + IMG / 2;
        const slideX = step.onLeft ? -30 : 30;

        const bundleLeft = step.onLeft
          ? LINE_X - GAP_FROM_LINE - IMG
          : LINE_X + GAP_FROM_LINE;

        return (
          <React.Fragment key={i}>
            {/* Marker on line */}
            <div
              style={{
                position: "absolute",
                left: LINE_X - MARKER_SIZE / 2,
                top: markerY - MARKER_SIZE / 2,
                width: MARKER_SIZE,
                height: MARKER_SIZE,
                borderRadius: "50%",
                background: GOLD,
                boxShadow: `0 0 14px ${GOLD}88`,
                opacity: p,
                transform: `scale(${interpolate(p, [0, 1], [0, 1])})`,
                zIndex: 3,
              }}
            />

            {/* Image */}
            <div
              style={{
                position: "absolute",
                top: step.top,
                left: bundleLeft,
                width: IMG,
                height: IMG,
                borderRadius: 24,
                overflow: "hidden",
                border: `3px solid ${step.color}55`,
                boxShadow: isLast ? `0 0 22px ${step.color}44` : `0 0 14px ${step.color}22`,
                opacity: p,
                transform: `translateX(${interpolate(p, [0, 1], [slideX, 0])}px)`,
                zIndex: 1,
              }}
            >
              <img
                src={staticFile(step.image)}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>

            {/* Text */}
            <div
              style={{
                position: "absolute",
                top: step.top + 20,
                left: step.onLeft ? undefined : bundleLeft + IMG + 20,
                right: step.onLeft ? 1920 - bundleLeft + 20 : undefined,
                display: "flex",
                flexDirection: "column",
                gap: 8,
                alignItems: step.onLeft ? "flex-end" : "flex-start",
                whiteSpace: "nowrap",
                opacity: p,
                transform: `translateX(${interpolate(p, [0, 1], [slideX, 0])}px)`,
                zIndex: 1,
              }}
            >
              <div
                style={{
                  fontFamily,
                  fontSize: 28,
                  fontWeight: 700,
                  color: step.color,
                }}
              >
                {step.tag}
              </div>
              <div
                style={{
                  fontFamily,
                  fontSize: 44,
                  fontWeight: 800,
                  color: isLast ? "#ef4444" : "#fff",
                  textShadow: isLast ? "0 0 16px rgba(239,68,68,0.4)" : undefined,
                }}
              >
                {step.label}
              </div>
            </div>
          </React.Fragment>
        );
      })}

      {/* Outro overlay + question text — fixed to full viewport */}
      {frame >= OUTRO_START && (
        <>
          <div
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              width: 1920,
              height: 1080,
              background: `rgba(0,0,0,${overlayOpacity})`,
              zIndex: 100,
            }}
          />
          <div
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              width: 1920,
              height: 1080,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 101,
              opacity: outroTextOpacity,
              transform: `translateY(${outroTextY}px)`,
            }}
          >
            <div
              style={{
                fontFamily,
                fontSize: 72,
                fontWeight: 800,
                color: "#fff",
                textAlign: "center",
                textShadow: "0 0 40px rgba(255,255,255,0.3)",
              }}
            >
              그렇다면, 기준은
              <br />
              어떻게 잡아야 할까요?
            </div>
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};
