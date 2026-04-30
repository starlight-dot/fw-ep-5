import React from "react";
import type { TrumpSceneData } from "../schemas";
import { SceneFrame } from "./patterns/SceneFrame";
import { SceneTitle } from "./patterns/SceneTitle";
import { Placeholder } from "./visuals_trump/Placeholder";
import { TitleCard } from "./visuals_trump/TitleCard";
import { Outro } from "./visuals_trump/Outro";
import { ChipStackHero } from "./visuals_trump/ChipStackHero";
import { LagDoubleedge } from "./visuals_trump/LagDoubleedge";
import { AsymmetricSeesaw } from "./visuals_trump/AsymmetricSeesaw";
import { LagLoose } from "./visuals_trump/LagLoose";
import { LagAggressive } from "./visuals_trump/LagAggressive";
import { OverbetFoldEquity } from "./visuals_trump/OverbetFoldEquity";
import { MadmanTheory } from "./visuals_trump/MadmanTheory";
import { CrazyRealActions } from "./visuals_trump/CrazyRealActions";
import { AnchoringNegotiation } from "./visuals_trump/AnchoringNegotiation";
import { FirstMoverSns } from "./visuals_trump/FirstMoverSns";
import { WeaknessMultiway } from "./visuals_trump/WeaknessMultiway";
import { WeaknessPotcontrol } from "./visuals_trump/WeaknessPotcontrol";
import { WeaknessTilt } from "./visuals_trump/WeaknessTilt";
import { StackTimeline } from "./visuals_trump/StackTimeline";
import { LessonsGood3 } from "./visuals_trump/LessonsGood3";
import { LessonsBad3 } from "./visuals_trump/LessonsBad3";
import { ChipSelfQuestion } from "./visuals_trump/ChipSelfQuestion";
import { MetaShiftOutro } from "./visuals_trump/MetaShiftOutro";
import { ThankYouOutro } from "./ThankYouOutro";
import {
  chapterAccents,
  layout,
  type AccentKey,
  type ChapterKey,
} from "../design/tokens";

interface TrumpSceneProps {
  scene: TrumpSceneData;
  index: number;
  total: number;
}

// 19씬 구조에 맞춘 fallback (모든 씬에 chapter가 명시돼 있으면 사용 안 됨)
function deriveChapter(id: number): ChapterKey {
  if (id <= 2) return "intro";
  if (id <= 5) return "diagnosis";
  if (id <= 7) return "bigstack";
  if (id <= 9) return "image";
  if (id <= 11) return "position";
  if (id <= 15) return "weakness";
  if (id <= 18) return "takeaway";
  return "outro";
}

const VALID_ACCENTS: ReadonlySet<AccentKey> = new Set([
  "trump",
  "chip",
  "warning",
  "info",
]);

const HERO_VISUALS: ReadonlySet<string> = new Set(["title-card"]);

export const TrumpScene: React.FC<TrumpSceneProps> = ({
  scene,
  index,
  total,
}) => {
  const chapter = (scene.chapter as ChapterKey | undefined) ?? deriveChapter(scene.id);
  const accent: AccentKey =
    scene.accentColor && VALID_ACCENTS.has(scene.accentColor as AccentKey)
      ? (scene.accentColor as AccentKey)
      : (chapterAccents[chapter] as AccentKey);

  const chapterLabel = `${String(index + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;

  const isHero = HERO_VISUALS.has(scene.visual);
  const audioDurationSec = scene.audioDuration ?? 4;

  const visualProps = {
    visualData: scene.visualData,
    accentColor: accent,
    audioDurationSec,
  };

  const safeArea = layout.safeArea;

  return (
    <SceneFrame chapter={chapter} chapterLabel={chapterLabel} showBrand>
      {isHero ? (
        <div
          style={{
            position: "absolute",
            top: safeArea.top,
            bottom: safeArea.bottom,
            left: safeArea.horizontal,
            right: safeArea.horizontal,
          }}
        >
          {renderHero(scene, visualProps)}
        </div>
      ) : (
        <>
          <div
            style={{
              position: "absolute",
              top: safeArea.top + 80,
              left: safeArea.horizontal,
              right: safeArea.horizontal,
              height: safeArea.titleBottom - safeArea.top - 80,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
            }}
          >
            <SceneTitle
              title={scene.title}
              subtitle={scene.subtitle}
              accent={accent}
            />
          </div>

          <div
            style={{
              position: "absolute",
              top: safeArea.titleBottom,
              bottom: safeArea.bottom,
              left: safeArea.horizontal,
              right: safeArea.horizontal,
            }}
          >
            {renderVisual(scene, visualProps)}
          </div>
        </>
      )}
    </SceneFrame>
  );
};

interface CommonVisualProps {
  visualData: any;
  accentColor: AccentKey;
  audioDurationSec: number;
}

function renderHero(
  scene: TrumpSceneData,
  props: CommonVisualProps,
): React.ReactNode {
  switch (scene.visual) {
    case "title-card":
      return <TitleCard {...props} />;
    default:
      return null;
  }
}

function renderVisual(
  scene: TrumpSceneData,
  props: CommonVisualProps,
): React.ReactNode {
  switch (scene.visual) {
    // 인트로
    case "chip-stack-hero":
      return <ChipStackHero {...props} />;
    // 진단 (LAG 분리)
    case "lag-loose":
      return <LagLoose {...props} />;
    case "lag-aggressive":
      return <LagAggressive {...props} />;
    case "lag-doubleedge":
      return <LagDoubleedge {...props} />;
    // 빅스택 운영
    case "asymmetric-seesaw":
      return <AsymmetricSeesaw {...props} />;
    case "overbet-foldequity":
      return <OverbetFoldEquity {...props} />;
    // 테이블 이미지
    case "madman-theory":
      return <MadmanTheory {...props} />;
    case "crazy-real-actions":
      return <CrazyRealActions {...props} />;
    // 포지션
    case "anchoring-negotiation":
      return <AnchoringNegotiation {...props} />;
    case "first-mover-sns":
      return <FirstMoverSns {...props} />;
    // 약점 (3분할)
    case "weakness-multiway":
      return <WeaknessMultiway {...props} />;
    case "weakness-potcontrol":
      return <WeaknessPotcontrol {...props} />;
    case "weakness-tilt":
      return <WeaknessTilt {...props} />;
    case "stack-timeline":
      return <StackTimeline {...props} />;
    // 교훈 (분리)
    case "lessons-good-3":
      return <LessonsGood3 {...props} />;
    case "lessons-bad-3":
      return <LessonsBad3 {...props} />;
    case "chip-self-question":
      return <ChipSelfQuestion {...props} />;
    // 아웃트로
    case "meta-shift-outro":
      return <MetaShiftOutro {...props} />;
    case "thank-you-outro":
      return <ThankYouOutro />;
    case "outro":
      return <Outro {...props} />;
    default:
      return <Placeholder visualKey={`unknown:${scene.visual}`} />;
  }
}
