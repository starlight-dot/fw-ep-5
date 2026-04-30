import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { motion } from "../../design/tokens";

interface Phase {
  at: number; // 0 ~ 1 (전체 오디오 길이 대비 비율)
  children: React.ReactNode;
}

interface PhaseTransitionProps {
  phases: Phase[];
  audioDurationSec: number;
  fadeFrames?: number;
}

// combined 씬의 phase 전환 wrapper
// at은 0~1 비율로 phase 시작 시점을 지정
export const PhaseTransition: React.FC<PhaseTransitionProps> = ({
  phases,
  audioDurationSec,
  fadeFrames = motion.duration.normal,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const totalFrames = audioDurationSec * fps;

  return (
    <>
      {phases.map((phase, idx) => {
        const startFrame = phase.at * totalFrames;
        const next = phases[idx + 1];
        const endFrame = next ? next.at * totalFrames : totalFrames + fadeFrames;

        const opacity = interpolate(
          frame,
          [
            startFrame,
            startFrame + fadeFrames,
            endFrame - fadeFrames,
            endFrame,
          ],
          [0, 1, 1, 0],
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          },
        );

        if (opacity <= 0) return null;

        return (
          <AbsoluteFill
            key={idx}
            style={{
              opacity,
            }}
          >
            {phase.children}
          </AbsoluteFill>
        );
      })}
    </>
  );
};
