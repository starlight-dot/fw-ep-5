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
import { Hierarchy } from "./visuals/Hierarchy";
import { TextFocus } from "./visuals/TextFocus";
import { ProcessFlow } from "./visuals/ProcessFlow";
import { ChartComparison } from "./visuals/ChartComparison";
import { Highlight } from "./visuals/Highlight";
import { Checklist } from "./visuals/Checklist";
import { Venn } from "./visuals/Venn";
import { BeforeAfter } from "./visuals/BeforeAfter";
import { IconGrid } from "./visuals/IconGrid";
import { Alert } from "./visuals/Alert";
import { FeatureCards } from "./visuals/FeatureCards";
import { BigNumber } from "./visuals/BigNumber";
import { Definition } from "./visuals/Definition";
import { ChartBar } from "./visuals/ChartBar";
import { ProsCons } from "./visuals/ProsCons";
import { CauseEffect } from "./visuals/CauseEffect";
import { PortraitCompare } from "./visuals/PortraitCompare";
import { PokerPush } from "./visuals/PokerPush";
import { DeadRun } from "./visuals/DeadRun";
import { MentalVsSystem } from "./visuals/MentalVsSystem";
import { SystemChecklist } from "./visuals/SystemChecklist";
import { FeelingVsSystem } from "./visuals/FeelingVsSystem";
import { CareerChecklist } from "./visuals/CareerChecklist";
import { WillVsRoutine } from "./visuals/WillVsRoutine";
import { Conclusion } from "./visuals/Conclusion";

interface ContentSceneProps {
  scene: Scene;
  sceneIndex: number;
  totalScenes: number;
}

const LAYOUT_B_VISUALS = [
  "text-focus",
  "highlight",
  "before-after",
  "question",
  "venn",
  "alert",
  "hierarchy",
  "process-flow",
  "chart-comparison",
  "checklist",
  "icon-grid",
  "feature-cards",
  "big-number",
  "definition",
  "chart-bar",
  "pros-cons",
  "cause-effect",
  "portrait-compare",
  "poker-push",
  "dead-run",
  "mental-vs-system",
  "system-checklist",
  "feeling-vs-system",
  "career-checklist",
  "will-vs-routine",
  "conclusion",
];

function VisualRenderer({
  visual,
  visualData,
  accentColor,
}: {
  visual: string;
  visualData: any;
  accentColor: string;
}) {
  switch (visual) {
    case "question":
      return <Question visualData={visualData} accentColor={accentColor} />;
    case "hierarchy":
      return <Hierarchy visualData={visualData} accentColor={accentColor} />;
    case "text-focus":
      return <TextFocus visualData={visualData} accentColor={accentColor} />;
    case "process-flow":
      return <ProcessFlow visualData={visualData} accentColor={accentColor} />;
    case "chart-comparison":
      return <ChartComparison visualData={visualData} accentColor={accentColor} />;
    case "highlight":
      return <Highlight visualData={visualData} accentColor={accentColor} />;
    case "checklist":
      return <Checklist visualData={visualData} accentColor={accentColor} />;
    case "venn":
      return <Venn visualData={visualData} accentColor={accentColor} />;
    case "before-after":
      return <BeforeAfter visualData={visualData} accentColor={accentColor} />;
    case "icon-grid":
      return <IconGrid visualData={visualData} accentColor={accentColor} />;
    case "alert":
      return <Alert visualData={visualData} accentColor={accentColor} />;
    case "feature-cards":
      return <FeatureCards visualData={visualData} accentColor={accentColor} />;
    case "big-number":
      return <BigNumber visualData={visualData} accentColor={accentColor} />;
    case "definition":
      return <Definition visualData={visualData} accentColor={accentColor} />;
    case "chart-bar":
      return <ChartBar visualData={visualData} accentColor={accentColor} />;
    case "pros-cons":
      return <ProsCons visualData={visualData} accentColor={accentColor} />;
    case "cause-effect":
      return <CauseEffect visualData={visualData} accentColor={accentColor} />;
    case "portrait-compare":
      return <PortraitCompare visualData={visualData} accentColor={accentColor} />;
    case "poker-push":
      return <PokerPush visualData={visualData} accentColor={accentColor} />;
    case "dead-run":
      return <DeadRun visualData={visualData} accentColor={accentColor} />;
    case "mental-vs-system":
      return <MentalVsSystem visualData={visualData} accentColor={accentColor} />;
    case "system-checklist":
      return <SystemChecklist visualData={visualData} accentColor={accentColor} />;
    case "feeling-vs-system":
      return <FeelingVsSystem visualData={visualData} accentColor={accentColor} />;
    case "career-checklist":
      return <CareerChecklist visualData={visualData} accentColor={accentColor} />;
    case "will-vs-routine":
      return <WillVsRoutine visualData={visualData} accentColor={accentColor} />;
    case "conclusion":
      return <Conclusion visualData={visualData} accentColor={accentColor} />;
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
  const bgImgOpacity = interpolate(bgImgProgress, [0, 1], [0, 0.4]);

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
              transform: "scale(1.35)",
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
        height: centered ? "100%" : subtitle ? "32%" : "22%",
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
            top: scene.subtitle ? "32%" : scene.title ? "18%" : "5%",
            left: 0,
            right: 0,
            bottom: "12%",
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
            />
          </Sequence>
        </div>
      )}

    </AbsoluteFill>
  );
}
