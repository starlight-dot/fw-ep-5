import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../../Root";
import { SurvivalList } from "../SurvivalList";
import { getPhaseSplit, getCrossfade } from "./phaseHelper";

interface SurvivalToFloatingProps {
  visualData: {
    sectionTitle?: string;
    items: Array<{ icon: string; label: string }>;
    conclusion: string;
    finalText: string;
    finalSub?: string;
    phaseRatio: number;
  };
  accentColor: string;
  audioDurationSec?: number;
}

export const SurvivalToFloating: React.FC<SurvivalToFloatingProps> = ({
  visualData,
  accentColor,
  audioDurationSec,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const totalFrames = Math.ceil((audioDurationSec ?? 22) * fps);
  const { first } = getPhaseSplit(visualData.phaseRatio, totalFrames);
  const { first: aOp, second: bOp } = getCrossfade(frame, first, 8);

  // Phase 1: section title
  const tP = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 90, mass: 1 },
  });
  const tOp = interpolate(tP, [0, 1], [0, 1]);
  const tY = interpolate(tP, [0, 1], [12, 0]);

  // Phase 2: big highlight (frame relative to phase 2)
  const f2 = frame - first;
  const subP = spring({
    frame: f2 - 2,
    fps,
    config: { damping: 14, stiffness: 80, mass: 1 },
  });
  const subOp2 = interpolate(subP, [0, 1], [0, 1]);

  const mainP = spring({
    frame: f2 - 20,
    fps,
    config: { damping: 12, stiffness: 70, mass: 1.2 },
  });
  const mainOp2 = interpolate(mainP, [0, 1], [0, 1]);
  const mainScale = interpolate(mainP, [0, 1], [0.8, 1]);

  return (
    <AbsoluteFill>
      {/* Phase 1: Survival list */}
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
              fontSize: 46,
              fontWeight: 900,
              color: "#ffffff",
              textAlign: "center",
              letterSpacing: "-0.03em",
              opacity: tOp,
              transform: `translateY(${tY}px)`,
              textShadow: `0 0 30px ${accentColor}55`,
              marginBottom: 10,
            }}
          >
            {visualData.sectionTitle ?? "모세의 생존 전략"}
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
            <SurvivalList
              visualData={{
                items: visualData.items,
                conclusion: visualData.conclusion,
              }}
              accentColor={accentColor}
              startFrame={0}
            />
          </div>
        </AbsoluteFill>
      </AbsoluteFill>

      {/* Phase 2: Big highlight */}
      <AbsoluteFill style={{ opacity: bOp }}>
        <AbsoluteFill
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "0 80px",
            position: "relative",
          }}
        >
          <div
            style={{
              position: "absolute",
              width: 900,
              height: 900,
              borderRadius: "50%",
              background: `radial-gradient(circle, ${accentColor}18, transparent)`,
              filter: "blur(100px)",
              zIndex: 0,
            }}
          />

          {visualData.finalSub && (
            <div
              style={{
                fontFamily,
                fontSize: 36,
                fontWeight: 500,
                color: "rgba(255,255,255,0.55)",
                marginBottom: 24,
                opacity: subOp2,
                zIndex: 1,
              }}
            >
              {visualData.finalSub}
            </div>
          )}

          <div
            style={{
              fontFamily,
              fontSize: 112,
              fontWeight: 900,
              color: accentColor,
              textAlign: "center",
              lineHeight: 1.2,
              letterSpacing: "-0.03em",
              whiteSpace: "pre-line",
              opacity: mainOp2,
              transform: `scale(${mainScale})`,
              textShadow: `0 0 50px ${accentColor}88, 0 0 120px ${accentColor}44`,
              zIndex: 1,
            }}
          >
            {visualData.finalText}
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
