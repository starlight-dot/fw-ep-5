import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { RealQuestion } from "../RealQuestion";
import { DecisionNature } from "../DecisionNature";
import { getPhaseSplit, getCrossfade } from "./phaseHelper";

interface RealQuestionFullProps {
  visualData: {
    wrongQuestion: string;
    rightQuestion: string;
    negatives: string[];
    positive: string;
    spectrum: {
      left: { label: string; arrow: string };
      right: { label: string; arrow: string };
    };
    phaseRatio: number;
  };
  accentColor: string;
  audioDurationSec?: number;
}

export const RealQuestionFull: React.FC<RealQuestionFullProps> = ({
  visualData,
  accentColor,
  audioDurationSec,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const totalFrames = Math.ceil((audioDurationSec ?? 40) * fps);
  const { first } = getPhaseSplit(visualData.phaseRatio, totalFrames);
  const { first: aOp, second: bOp } = getCrossfade(frame, first, 8);

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: aOp }}>
        <RealQuestion
          visualData={{
            wrongQuestion: visualData.wrongQuestion,
            rightQuestion: visualData.rightQuestion,
          }}
          accentColor={accentColor}
          startFrame={0}
        />
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: bOp }}>
        <DecisionNature
          visualData={{
            negatives: visualData.negatives,
            positive: visualData.positive,
            spectrum: {
              left: {
                label: visualData.spectrum.left.label,
                arrow: visualData.spectrum.left.arrow,
                color: "gray",
              },
              right: {
                label: visualData.spectrum.right.label,
                arrow: visualData.spectrum.right.arrow,
                color: "gold",
              },
            },
          }}
          accentColor={accentColor}
          startFrame={first}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
