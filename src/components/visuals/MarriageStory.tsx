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
  { image: "연인.png", tag: "심심함", label: "기준 없는 만남", color: "#60a5fa", top: 100, onLeft: true },
  { image: "임신.png", tag: "당황", label: "덜컥 임신", color: "#f59e0b", top: 270, onLeft: false },
  { image: "결혼.png", tag: "갈등", label: "얼떨결 결혼", color: "#f97316", top: 440, onLeft: true },
  { image: "이혼.png", tag: "파국", label: "예견된 이혼", color: "#ef4444", top: 610, onLeft: false },
];

interface MarriageStoryProps {
  visualData: any;
  accentColor: string;
}

export const MarriageStory: React.FC<MarriageStoryProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const STEP_FRAMES = [15, 300, 360, 570]; // 1단계 즉시, 2단계 18초, 3단계 20초, 4단계 27초

  const stepProgs = STEPS.map((_, i) =>
    spring({ frame: frame - STEP_FRAMES[i], fps, config: { damping: 12, stiffness: 60, mass: 1 } }),
  );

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

        // bundleLeft: position the image+text bundle relative to the line
        // onLeft: image right edge at LINE_X - GAP, text to the left of image
        // onRight: image left edge at LINE_X + GAP, text to the right of image
        const bundleLeft = step.onLeft
          ? LINE_X - GAP_FROM_LINE - IMG // image right edge = LINE_X - GAP
          : LINE_X + GAP_FROM_LINE;      // image left edge = LINE_X + GAP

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

            {/* Text — on the outer side of image (away from line) */}
            <div
              style={{
                position: "absolute",
                top: step.top + 20,
                // onLeft: text to the left of image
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
    </AbsoluteFill>
  );
};
