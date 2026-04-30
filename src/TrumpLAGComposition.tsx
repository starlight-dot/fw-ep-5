import React from "react";
import { Audio, staticFile, useVideoConfig } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { TrumpScene } from "./components/TrumpScene";
import type { TrumpCompositionProps, TrumpSceneData } from "./schemas";
import { motion } from "./design/tokens";

const TRANSITION_FRAMES = motion.duration.enter;

function getTransition(type?: string) {
  switch (type) {
    case "slideUp":
      return slide({ direction: "from-bottom" });
    case "slideLeft":
      return slide({ direction: "from-left" });
    case "slideRight":
      return slide({ direction: "from-right" });
    case "fadeIn":
    default:
      return fade();
  }
}

function audioPath(scene: TrumpSceneData): string {
  return `audio/trump_lag/scene_${scene.id}.wav`;
}

export const TrumpLAGComposition: React.FC<TrumpCompositionProps> = ({ scenes }) => {
  const { fps } = useVideoConfig();

  if (!scenes || scenes.length === 0) {
    return null;
  }

  return (
    <TransitionSeries>
      {scenes.map((scene, i) => {
        const buffer = 0.3;
        const duration = Math.ceil(((scene.audioDuration ?? 4) + buffer) * fps);

        return (
          <React.Fragment key={scene.id}>
            <TransitionSeries.Sequence durationInFrames={duration}>
              <TrumpScene scene={scene} index={i} total={scenes.length} />
              {scene.narration?.trim() ? (
                <Audio src={staticFile(audioPath(scene))} volume={1} />
              ) : null}
            </TransitionSeries.Sequence>
            {i < scenes.length - 1 && (
              <TransitionSeries.Transition
                presentation={getTransition(scenes[i + 1].transition)}
                timing={linearTiming({ durationInFrames: TRANSITION_FRAMES })}
              />
            )}
          </React.Fragment>
        );
      })}
    </TransitionSeries>
  );
};
