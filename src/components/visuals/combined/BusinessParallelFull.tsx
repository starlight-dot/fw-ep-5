import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { BusinessParallel } from "../BusinessParallel";
import { MarketFlop } from "../MarketFlop";
import { getPhaseSplit, getCrossfade } from "./phaseHelper";

interface BusinessParallelFullProps {
  visualData: {
    left: { title: string; icon: string; items: string[] };
    right: { title: string; icon: string; items: string[] };
    thought: string;
    flop: Array<{ rank: string; suit: string; label: string }>;
    realize: string;
    phaseRatio: number;
  };
  accentColor: string;
  audioDurationSec?: number;
}

export const BusinessParallelFull: React.FC<BusinessParallelFullProps> = ({
  visualData,
  accentColor,
  audioDurationSec,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const totalFrames = Math.ceil((audioDurationSec ?? 37) * fps);
  const { first } = getPhaseSplit(visualData.phaseRatio, totalFrames);
  const { first: aOp, second: bOp } = getCrossfade(frame, first, 8);

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: aOp }}>
        <BusinessParallel
          visualData={{
            left: visualData.left,
            right: visualData.right,
          }}
          accentColor={accentColor}
          startFrame={0}
        />
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: bOp }}>
        <MarketFlop
          visualData={{
            thought: visualData.thought,
            flop: visualData.flop,
            realize: visualData.realize,
          }}
          accentColor={accentColor}
          startFrame={first}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
