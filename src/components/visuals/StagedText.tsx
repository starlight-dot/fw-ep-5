import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

type LineSize = "sm" | "md" | "lg";
type LineColor = "white" | "gold";

interface StagedTextProps {
  visualData: {
    lines: Array<{
      text: string;
      size: LineSize;
      color: LineColor;
    }>;
    holdAtEndSec?: number;
    fadeOutSec?: number;
  };
  accentColor: string;
  audioDurationSec?: number;
}

const SIZE_MAP: Record<LineSize, number> = {
  sm: 44,
  md: 68,
  lg: 104,
};

const WEIGHT_MAP: Record<LineSize, number> = {
  sm: 500,
  md: 700,
  lg: 900,
};

export const StagedText: React.FC<StagedTextProps> = ({
  visualData,
  accentColor,
  audioDurationSec,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const lines = visualData.lines;
  const totalFrames = Math.ceil((audioDurationSec ?? 8) * fps);

  const LINE_IN_GAP = 22;
  const FADE_OUT_DUR = Math.round((visualData.fadeOutSec ?? 0.8) * fps);
  const fadeOutStart = totalFrames - FADE_OUT_DUR;

  const globalFadeOut = interpolate(
    frame,
    [fadeOutStart, totalFrames],
    [1, 0],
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
        gap: 20,
        position: "relative",
      }}
    >
      {/* Radial glow */}
      <div
        style={{
          position: "absolute",
          width: 1000,
          height: 1000,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${accentColor}14, transparent)`,
          filter: "blur(100px)",
          zIndex: 0,
          opacity: globalFadeOut,
        }}
      />

      {lines.map((line, i) => {
        const delay = 8 + i * LINE_IN_GAP;
        const p = spring({
          frame: frame - delay,
          fps,
          config: { damping: 14, stiffness: 80, mass: 1 },
        });
        const appearOp = interpolate(p, [0, 1], [0, 1]);
        const appearY = interpolate(p, [0, 1], [18, 0]);

        const isGold = line.color === "gold";
        const size = SIZE_MAP[line.size];
        const weight = WEIGHT_MAP[line.size];
        const color = isGold ? accentColor : "#ffffff";

        return (
          <div
            key={i}
            style={{
              fontFamily,
              fontSize: size,
              fontWeight: weight,
              color,
              textAlign: "center",
              letterSpacing: "-0.02em",
              lineHeight: 1.25,
              opacity: appearOp * globalFadeOut,
              transform: `translateY(${appearY}px)`,
              textShadow: isGold
                ? `0 0 40px ${accentColor}99, 0 0 80px ${accentColor}44`
                : "0 2px 12px rgba(0,0,0,0.5)",
              zIndex: 1,
              whiteSpace: "pre-line",
            }}
          >
            {line.text}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
