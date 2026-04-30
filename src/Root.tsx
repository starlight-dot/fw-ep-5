import React from "react";
import { Composition } from "remotion";
import { loadFont } from "@remotion/google-fonts/NotoSansKR";
import { MainComposition } from "./MainComposition";
import { TrumpLAGComposition } from "./TrumpLAGComposition";
import { ThankYouOutro } from "./components/ThankYouOutro";
import { CompositionSchema, TrumpCompositionSchema } from "./schemas";
import mosesData from "./data/scenes_moses.json";
import trumpData from "./data/scenes.json";
import handrangeData from "./data/scenes_handrange.json";

const { fontFamily } = loadFont("normal", {
  weights: ["400", "600", "800"],
  ignoreTooManyRequestsWarning: true,
});

export { fontFamily };

const FPS = 30;
const TRANSITION_FRAMES = 18;

function calcTotalFrames(scenes: any[]) {
  return scenes.reduce((acc: number, scene: any) => {
    const duration = Math.ceil(((scene.audioDuration || 4) + 0.3) * FPS);
    return acc + duration;
  }, 0) - (scenes.length - 1) * TRANSITION_FRAMES;
}

export const RemotionRoot: React.FC = () => {
  const mosesScenes = mosesData.scenes;
  const handrangeScenes = handrangeData.scenes;
  const trumpScenes = trumpData.scenes;
  const trumpFrames = trumpScenes.length > 0 ? calcTotalFrames(trumpScenes) : FPS * 4;

  return (
    <>
      <Composition
        id="TrumpLAG"
        component={TrumpLAGComposition}
        durationInFrames={trumpFrames}
        fps={FPS}
        width={1920}
        height={1080}
        schema={TrumpCompositionSchema}
        defaultProps={{
          scenes: trumpScenes as any,
        }}
      />
      <Composition
        id="MainComposition"
        component={MainComposition}
        durationInFrames={calcTotalFrames(mosesScenes)}
        fps={FPS}
        width={1920}
        height={1080}
        schema={CompositionSchema}
        defaultProps={{
          scenes: mosesScenes as any,
        }}
      />
      <Composition
        id="HandRange"
        component={MainComposition}
        durationInFrames={calcTotalFrames(handrangeScenes)}
        fps={FPS}
        width={1920}
        height={1080}
        schema={CompositionSchema}
        defaultProps={{
          scenes: handrangeScenes as any,
        }}
      />
      <Composition
        id="ThankYouOutro"
        component={ThankYouOutro}
        durationInFrames={180}
        fps={FPS}
        width={1920}
        height={1080}
      />
    </>
  );
};
