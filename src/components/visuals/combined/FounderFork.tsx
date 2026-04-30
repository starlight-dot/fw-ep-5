import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../../Root";
import { FounderPattern } from "../FounderPattern";
import { MosesFork } from "../MosesFork";
import { getPhaseSplit, getCrossfade } from "./phaseHelper";

interface FounderForkProps {
  visualData: {
    graphTitle?: string;
    stages: string[];
    quote: string;
    reality: string;
    choiceA: { label: string; subtext?: string };
    choiceB: { label: string; subtext?: string };
    selected: "A" | "B";
    phaseRatio: number;
  };
  accentColor: string;
  audioDurationSec?: number;
}

export const FounderFork: React.FC<FounderForkProps> = ({
  visualData,
  accentColor,
  audioDurationSec,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const totalFrames = Math.ceil((audioDurationSec ?? 40) * fps);
  const { first } = getPhaseSplit(visualData.phaseRatio, totalFrames);
  const { first: aOp, second: bOp } = getCrossfade(frame, first, 8);

  // Phase 1 title animation (frame relative to phase 1 start = 0)
  const titleP = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 90, mass: 1 },
  });
  const titleOp = interpolate(titleP, [0, 1], [0, 1]);
  const titleY = interpolate(titleP, [0, 1], [12, 0]);

  return (
    <AbsoluteFill>
      {/* Phase 1: Graph */}
      <AbsoluteFill style={{ opacity: aOp }}>
        <AbsoluteFill
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "40px 40px 20px",
          }}
        >
          <div
            style={{
              fontFamily,
              fontSize: 48,
              fontWeight: 900,
              color: "#ffffff",
              textAlign: "center",
              letterSpacing: "-0.03em",
              opacity: titleOp,
              transform: `translateY(${titleY}px)`,
              textShadow: `0 0 30px ${accentColor}55`,
              marginBottom: 20,
            }}
          >
            {visualData.graphTitle ?? "창업자의 패턴"}
          </div>
          <div
            style={{
              flex: 1,
              width: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <FounderPattern
              visualData={{ stages: visualData.stages }}
              accentColor={accentColor}
              startFrame={0}
            />
          </div>
        </AbsoluteFill>
      </AbsoluteFill>

      {/* Phase 2: Fork */}
      <AbsoluteFill style={{ opacity: bOp }}>
        <MosesFork
          visualData={{
            quote: visualData.quote,
            reality: visualData.reality,
            choiceA: visualData.choiceA,
            choiceB: visualData.choiceB,
            selected: visualData.selected,
          }}
          accentColor={accentColor}
          startFrame={first}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
