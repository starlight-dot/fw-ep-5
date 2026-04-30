import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { HandExample } from "../HandExample";
import { FloatingCalc } from "../FloatingCalc";
import { getPhaseSplit, getCrossfade } from "./phaseHelper";

interface HandSimulationProps {
  visualData: {
    hero: {
      position: string;
      cards: Array<{ rank: string; suit: string }>;
    };
    flop: Array<{ rank: string; suit: string }>;
    statusLabel: string;
    planNote: string;
    heroScenarios: Array<{ icon: string; label: string; result: string }>;
    villainCards: string[];
    villainNote: string;
    phaseRatio: number;
  };
  accentColor: string;
  audioDurationSec?: number;
}

export const HandSimulation: React.FC<HandSimulationProps> = ({
  visualData,
  accentColor,
  audioDurationSec,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const totalFrames = Math.ceil((audioDurationSec ?? 50) * fps);
  const { first } = getPhaseSplit(visualData.phaseRatio, totalFrames);
  const { first: aOp, second: bOp } = getCrossfade(frame, first, 8);

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: aOp }}>
        <HandExample
          visualData={{
            hero: visualData.hero,
            flop: visualData.flop,
            status: {
              pair: false,
              draw: false,
              label: visualData.statusLabel,
            },
            note: visualData.planNote,
          }}
          accentColor={accentColor}
          startFrame={0}
        />
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: bOp }}>
        <FloatingCalc
          visualData={{
            hero: {
              title: "히어로 시나리오",
              items: visualData.heroScenarios,
            },
            villain: {
              title: "UTG 레인지",
              cards: visualData.villainCards,
              note: visualData.villainNote,
            },
          }}
          accentColor={accentColor}
          startFrame={first}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
