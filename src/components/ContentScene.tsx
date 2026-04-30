import React from "react";
import {
  AbsoluteFill,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
  staticFile,
} from "remotion";
import { SceneLayout } from "./SceneLayout";
import { StaggeredTitle, KeywordBadge } from "./AnimatedText";
import { fontFamily } from "../Root";
import type { Scene } from "../schemas";

import { Question } from "./visuals/Question";
import { ChartComparison } from "./visuals/ChartComparison";
import { Highlight } from "./visuals/Highlight";
import { Alert } from "./visuals/Alert";
import { Definition } from "./visuals/Definition";
import { Conclusion } from "./visuals/Conclusion";
import { Dialogue } from "./visuals/Dialogue";
import { FoldEquity } from "./visuals/FoldEquity";
import { ValueBetChart } from "./visuals/ValueBetChart";
import { BluffReveal } from "./visuals/BluffReveal";
import { FoldEquityCombo } from "./visuals/FoldEquityCombo";
import { ValueBetCompare } from "./visuals/ValueBetCompare";
import { BluffMarriage } from "./visuals/BluffMarriage";
import { BluffRisk } from "./visuals/BluffRisk";
import { ConclusionCards } from "./visuals/ConclusionCards";
import { Timeline } from "./visuals/Timeline";
import { EmotionFlow } from "./visuals/EmotionFlow";
import { PokerConnection } from "./visuals/PokerConnection";
import { EmotionHijack } from "./visuals/EmotionHijack";
import { EmotionWrapper } from "./visuals/EmotionWrapper";
import { MoviePoll } from "./visuals/MoviePoll";
import { HandRangeMatrix } from "./visuals/HandRangeMatrix";
import { SpectrumRange } from "./visuals/SpectrumRange";
import { MaximizerScene } from "./visuals/MaximizerScene";
import { SatisficingEquals } from "./visuals/SatisficingEquals";
import { OptimalStopping } from "./visuals/OptimalStopping";
import { TimeIsNotFree } from "./visuals/TimeIsNotFree";
import { VirtueLoop } from "./visuals/VirtueLoop";
import { FinalConclusion } from "./visuals/FinalConclusion";
import { MarriageStory } from "./visuals/MarriageStory";
import { PokerStory } from "./visuals/PokerStory";
import { DominoEffect } from "./visuals/DominoEffect";
import { ExodusTimeline } from "./visuals/ExodusTimeline";
import { MosesChoice } from "./visuals/MosesChoice";
import { FounderPattern } from "./visuals/FounderPattern";
import { MosesFork } from "./visuals/MosesFork";
import { SurvivalList } from "./visuals/SurvivalList";
import { FloatingDefinition } from "./visuals/FloatingDefinition";
import { HandExample } from "./visuals/HandExample";
import { FloatingCalc } from "./visuals/FloatingCalc";
import { TurnMoment } from "./visuals/TurnMoment";
import { BusinessParallel } from "./visuals/BusinessParallel";
import { MarketFlop } from "./visuals/MarketFlop";
import { RealQuestion } from "./visuals/RealQuestion";
import { DecisionNature } from "./visuals/DecisionNature";
import { DecisionFrame } from "./visuals/DecisionFrame";
import { IntroExodus } from "./visuals/combined/IntroExodus";
import { MosesQuestionCombined } from "./visuals/combined/MosesQuestionCombined";
import { FounderFork } from "./visuals/combined/FounderFork";
import { SurvivalToFloating } from "./visuals/combined/SurvivalToFloating";
import { HandSimulation } from "./visuals/combined/HandSimulation";
import { TurnMomentFull } from "./visuals/combined/TurnMomentFull";
import { FloatingWarning } from "./visuals/combined/FloatingWarning";
import { BusinessParallelFull } from "./visuals/combined/BusinessParallelFull";
import { RealQuestionFull } from "./visuals/combined/RealQuestionFull";
import { CoreMessageFull } from "./visuals/combined/CoreMessageFull";
import { StagedText } from "./visuals/StagedText";
import { TitleCard } from "./visuals/TitleCard";
import { IntroHook } from "./visuals/IntroHook";
import { ExodusIntro } from "./visuals/ExodusIntro";

interface ContentSceneProps {
  scene: Scene;
  sceneIndex: number;
  totalScenes: number;
}

const LAYOUT_B_VISUALS = [
  "question",
  "chart-comparison",
  "highlight",
  "alert",
  "definition",
  "conclusion",
  "dialogue",
  "fold-equity",
  "value-bet-chart",
  "bluff-reveal",
  "fold-equity-combo",
  "value-bet-compare",
  "bluff-marriage",
  "bluff-risk",
  "conclusion-cards",
  "timeline",
  "emotion-flow",
  "poker-connection",
  "emotion-hijack",
  "emotion-wrapper",
  "movie-poll",
  "hand-range-matrix",
  "spectrum-range",
  "maximizer-scene",
  "satisficing-equals",
  "optimal-stopping",
  "time-is-not-free",
  "virtue-loop",
  "final-conclusion",
  "marriage-story",
  "poker-story",
  "domino-effect",
  "exodus-timeline",
  "moses-choice",
  "founder-pattern",
  "moses-fork",
  "survival-list",
  "floating-definition",
  "hand-example",
  "floating-calc",
  "turn-moment",
  "business-parallel",
  "market-flop",
  "real-question",
  "decision-nature",
  "decision-frame",
  "intro-exodus",
  "moses-question-combined",
  "founder-fork",
  "survival-to-floating",
  "hand-simulation",
  "turn-moment-full",
  "floating-warning",
  "business-parallel-full",
  "real-question-full",
  "core-message-full",
  "staged-text",
  "title-card",
  "intro-hook",
  "exodus-intro",
];

function VisualRenderer({
  visual,
  visualData,
  accentColor,
  audioDurationSec,
}: {
  visual: string;
  visualData: any;
  accentColor: string;
  audioDurationSec?: number;
}) {
  switch (visual) {
    case "question":
      if (visualData?.wrongQuestion || visualData?.rightQuestion) {
        return <RealQuestion visualData={visualData} accentColor={accentColor} />;
      }
      return <Question visualData={visualData} accentColor={accentColor} />;
    case "chart-comparison":
      return <ChartComparison visualData={visualData} accentColor={accentColor} />;
    case "highlight":
      return <Highlight visualData={visualData} accentColor={accentColor} />;
    case "alert":
      return <Alert visualData={visualData} accentColor={accentColor} />;
    case "definition":
      return <Definition visualData={visualData} accentColor={accentColor} />;
    case "conclusion":
      return <Conclusion visualData={visualData} accentColor={accentColor} />;
    case "dialogue":
      return <Dialogue visualData={visualData} accentColor={accentColor} />;
    case "fold-equity":
      return <FoldEquity visualData={visualData} accentColor={accentColor} />;
    case "value-bet-chart":
      return <ValueBetChart visualData={visualData} accentColor={accentColor} />;
    case "bluff-reveal":
      return <BluffReveal visualData={visualData} accentColor={accentColor} />;
    case "fold-equity-combo":
      return <FoldEquityCombo visualData={visualData} accentColor={accentColor} />;
    case "value-bet-compare":
      return <ValueBetCompare visualData={visualData} accentColor={accentColor} />;
    case "bluff-marriage":
      return <BluffMarriage visualData={visualData} accentColor={accentColor} />;
    case "bluff-risk":
      return <BluffRisk visualData={visualData} accentColor={accentColor} />;
    case "conclusion-cards":
      return <ConclusionCards visualData={visualData} accentColor={accentColor} />;
    case "timeline":
      return <Timeline visualData={visualData} accentColor={accentColor} audioDurationSec={audioDurationSec} />;
    case "emotion-flow":
      return <EmotionFlow visualData={visualData} accentColor={accentColor} />;
    case "poker-connection":
      return <PokerConnection visualData={visualData} accentColor={accentColor} />;
    case "emotion-hijack":
      return <EmotionHijack visualData={visualData} accentColor={accentColor} />;
    case "emotion-wrapper":
      return <EmotionWrapper visualData={visualData} accentColor={accentColor} />;
    case "movie-poll":
      return <MoviePoll visualData={visualData} accentColor={accentColor} />;
    case "hand-range-matrix":
      return <HandRangeMatrix visualData={visualData} accentColor={accentColor} />;
    case "spectrum-range":
      return <SpectrumRange visualData={visualData} accentColor={accentColor} />;
    case "maximizer-scene":
      return <MaximizerScene visualData={visualData} accentColor={accentColor} />;
    case "satisficing-equals":
      return <SatisficingEquals visualData={visualData} accentColor={accentColor} />;
    case "optimal-stopping":
      return <OptimalStopping visualData={visualData} accentColor={accentColor} />;
    case "time-is-not-free":
      return <TimeIsNotFree visualData={visualData} accentColor={accentColor} />;
    case "virtue-loop":
      return <VirtueLoop visualData={visualData} accentColor={accentColor} />;
    case "final-conclusion":
      return <FinalConclusion visualData={visualData} accentColor={accentColor} />;
    case "marriage-story":
      return <MarriageStory visualData={visualData} accentColor={accentColor} />;
    case "poker-story":
      return <PokerStory visualData={visualData} accentColor={accentColor} />;
    case "domino-effect":
      return <DominoEffect visualData={visualData} accentColor={accentColor} />;
    case "exodus-timeline":
      return <ExodusTimeline visualData={visualData} accentColor={accentColor} />;
    case "moses-choice":
      return <MosesChoice visualData={visualData} accentColor={accentColor} />;
    case "founder-pattern":
      return <FounderPattern visualData={visualData} accentColor={accentColor} />;
    case "moses-fork":
      return <MosesFork visualData={visualData} accentColor={accentColor} />;
    case "survival-list":
      return <SurvivalList visualData={visualData} accentColor={accentColor} />;
    case "floating-definition":
      return <FloatingDefinition visualData={visualData} accentColor={accentColor} />;
    case "hand-example":
      return <HandExample visualData={visualData} accentColor={accentColor} />;
    case "floating-calc":
      return <FloatingCalc visualData={visualData} accentColor={accentColor} />;
    case "turn-moment":
      return <TurnMoment visualData={visualData} accentColor={accentColor} />;
    case "business-parallel":
      return <BusinessParallel visualData={visualData} accentColor={accentColor} />;
    case "market-flop":
      return <MarketFlop visualData={visualData} accentColor={accentColor} />;
    case "real-question":
      return <RealQuestion visualData={visualData} accentColor={accentColor} />;
    case "decision-nature":
      return <DecisionNature visualData={visualData} accentColor={accentColor} />;
    case "decision-frame":
      return <DecisionFrame visualData={visualData} accentColor={accentColor} />;
    case "intro-exodus":
      return <IntroExodus visualData={visualData} accentColor={accentColor} audioDurationSec={audioDurationSec} />;
    case "moses-question-combined":
      return <MosesQuestionCombined visualData={visualData} accentColor={accentColor} audioDurationSec={audioDurationSec} />;
    case "founder-fork":
      return <FounderFork visualData={visualData} accentColor={accentColor} audioDurationSec={audioDurationSec} />;
    case "survival-to-floating":
      return <SurvivalToFloating visualData={visualData} accentColor={accentColor} audioDurationSec={audioDurationSec} />;
    case "hand-simulation":
      return <HandSimulation visualData={visualData} accentColor={accentColor} audioDurationSec={audioDurationSec} />;
    case "turn-moment-full":
      return <TurnMomentFull visualData={visualData} accentColor={accentColor} audioDurationSec={audioDurationSec} />;
    case "floating-warning":
      return <FloatingWarning visualData={visualData} accentColor={accentColor} audioDurationSec={audioDurationSec} />;
    case "business-parallel-full":
      return <BusinessParallelFull visualData={visualData} accentColor={accentColor} audioDurationSec={audioDurationSec} />;
    case "real-question-full":
      return <RealQuestionFull visualData={visualData} accentColor={accentColor} audioDurationSec={audioDurationSec} />;
    case "core-message-full":
      return <CoreMessageFull visualData={visualData} accentColor={accentColor} audioDurationSec={audioDurationSec} />;
    case "staged-text":
      return <StagedText visualData={visualData} accentColor={accentColor} audioDurationSec={audioDurationSec} />;
    case "title-card":
      return <TitleCard visualData={visualData} accentColor={accentColor} />;
    case "intro-hook":
      return <IntroHook visualData={visualData} accentColor={accentColor} audioDurationSec={audioDurationSec} />;
    case "exodus-intro":
      return <ExodusIntro visualData={visualData} accentColor={accentColor} />;
    default:
      return null;
  }
}

export const ContentScene: React.FC<ContentSceneProps> = ({
  scene,
  sceneIndex,
  totalScenes,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isLayoutB = LAYOUT_B_VISUALS.includes(scene.visual) || scene.visual === "none";
  const bgImage = scene.visualData?.backgroundImage;

  const bgImgProgress = spring({
    frame: frame - 2,
    fps,
    config: { damping: 15, stiffness: 60, mass: 1.2 },
  });
  const bgImgOpacity = interpolate(bgImgProgress, [0, 1], [0, 0.2]);

  return (
    <SceneLayout
      backgroundColor={scene.backgroundColor}
      accentColor={scene.accentColor}
      sceneIndex={sceneIndex}
      totalScenes={totalScenes}
    >
      {bgImage && (
        <AbsoluteFill>
          <img
            src={staticFile(bgImage)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center center",
              opacity: bgImgOpacity,
              transform: "scale(1.05) scaleX(-1)",
              backgroundColor: scene.backgroundColor,
            }}
          />
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: `linear-gradient(180deg, ${scene.backgroundColor}aa 0%, ${scene.backgroundColor}dd 100%)`,
            }}
          />
        </AbsoluteFill>
      )}
      {isLayoutB ? (
        <LayoutB scene={scene} fps={fps} />
      ) : (
        <LayoutA scene={scene} fps={fps} />
      )}
    </SceneLayout>
  );
};

function LayoutA({ scene, fps }: { scene: Scene; fps: number }) {
  return (
    <AbsoluteFill style={{ flexDirection: "row" }}>
      {/* Left 38% - Title + Keywords */}
      <div
        style={{
          width: "38%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "120px 50px 60px 100px",
          alignItems: "center",
          gap: 30,
        }}
      >
        <Sequence from={5}>
          <StaggeredTitle
            text={scene.title}
            fontSize={56}
            delay={0}
          />
        </Sequence>

      </div>

      {/* Right 62% - Visual */}
      <div
        style={{
          width: "62%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "40px 40px 40px 20px",
        }}
      >
        <Sequence from={8}>
          <VisualRenderer
            visual={scene.visual}
            visualData={scene.visualData}
            accentColor={scene.accentColor}
            audioDurationSec={scene.audioDuration}
          />
        </Sequence>
      </div>
    </AbsoluteFill>
  );
}

function FadeInTitle({ title, subtitle, accentColor, centered, titleAccent }: { title: string; subtitle?: string; accentColor: string; centered?: boolean; titleAccent?: string }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const opacity = interpolate(frame, [10, 10 + fps * 1.2], [0, 1], {
    extrapolateRight: "clamp",
  });
  const translateY = interpolate(frame, [10, 10 + fps * 1.2], [18, 0], {
    extrapolateRight: "clamp",
  });

  const subOpacity = interpolate(frame, [20, 20 + fps * 1.2], [0, 1], {
    extrapolateRight: "clamp",
  });
  const subTranslateY = interpolate(frame, [20, 20 + fps * 1.2], [12, 0], {
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: centered ? "100%" : subtitle ? "22%" : "22%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: centered ? "center" : "flex-end",
        padding: centered ? "0 100px" : "0 100px 10px 100px",
      }}
    >
      <div
        style={{
          fontFamily,
          fontSize: centered ? 78 : 58,
          fontWeight: 700,
          color: "white",
          textAlign: "center",
          letterSpacing: "-0.02em",
          textShadow: centered ? `0 0 40px ${accentColor}66, 0 4px 12px rgba(0,0,0,0.7)` : `0 0 40px ${accentColor}44`,
          opacity,
          transform: `translateY(${translateY}px)`,
        }}
      >
        {titleAccent && title.includes(titleAccent)
          ? <>
              {title.split(titleAccent)[0]}
              <span style={{ color: accentColor }}>{titleAccent}</span>
              {title.split(titleAccent)[1]}
            </>
          : title}
      </div>
      {subtitle && (
        <div
          style={{
            fontFamily,
            fontSize: centered ? 36 : 34,
            fontWeight: 600,
            color: "#e8b84a",
            textAlign: "center",
            marginTop: centered ? 50 : 16,
            lineHeight: 1.6,
            opacity: subOpacity,
            transform: `translateY(${subTranslateY}px)`,
            textShadow: "0 2px 8px rgba(0,0,0,0.5)",
          }}
        >
          {subtitle.startsWith('"') || subtitle.startsWith('\u201C') ? (
            <div style={{ position: "relative", display: "inline-block" }}>
              <span style={{ fontSize: 160, fontWeight: 800, color: "#e8b84a", position: "absolute", top: -80, left: -60, lineHeight: 1 }}>{"\u201C"}</span>
              <span style={{ fontSize: 84, fontWeight: 800, color: "#ffffff", position: "relative", zIndex: 1, whiteSpace: "nowrap" }}>
                {subtitle.replace(/^[""\u201C]+|[""\u201D]+$/g, "")}
              </span>
              <span style={{ fontSize: 160, fontWeight: 800, color: "#e8b84a", position: "absolute", bottom: -100, right: -60, lineHeight: 1 }}>{"\u201D"}</span>
            </div>
          ) : (
            subtitle.split("\n").map((line, i) => (
              <div key={i}>{line}</div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

function LayoutB({ scene, fps }: { scene: Scene; fps: number }) {
  const isNoVisual = scene.visual === "none";

  return (
    <AbsoluteFill>
      {/* Top title bar - centered fade in */}
      {(scene.title || scene.subtitle) && (
        <FadeInTitle
          title={scene.title}
          subtitle={scene.subtitle}
          accentColor={scene.accentColor}
          centered={isNoVisual}
          titleAccent={scene.visualData?.titleAccent}
        />
      )}

      {/* Center visual */}
      {!isNoVisual && (
        <div
          style={{
            position: "absolute",
            top: scene.subtitle ? "20%" : scene.title ? "22%" : "5%",
            left: 0,
            right: 0,
            bottom: "3%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px 60px",
          }}
        >
          <Sequence from={8}>
            <VisualRenderer
              visual={scene.visual}
              visualData={scene.visualData}
              accentColor={scene.accentColor}
              audioDurationSec={scene.audioDuration}
            />
          </Sequence>
        </div>
      )}

    </AbsoluteFill>
  );
}
