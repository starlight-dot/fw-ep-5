import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../../Root";
import { TurnMoment } from "../TurnMoment";
import { getPhaseSplit, getCrossfade } from "./phaseHelper";

interface TurnMomentFullProps {
  visualData: {
    board: Array<{ rank: string; suit: string }>;
    turnIndex: number;
    claim: string;
    actions: Array<{ actor: string; action: string }>;
    winner: string;
    essenceText: string;
    essenceSub?: string;
    phaseRatio: number;
  };
  accentColor: string;
  audioDurationSec?: number;
}

export const TurnMomentFull: React.FC<TurnMomentFullProps> = ({
  visualData,
  accentColor,
  audioDurationSec,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const totalFrames = Math.ceil((audioDurationSec ?? 33) * fps);
  const { first } = getPhaseSplit(visualData.phaseRatio, totalFrames);
  const { first: aOp, second: bOp } = getCrossfade(frame, first, 8);

  // Phase 2 animations (frame relative to phase 2 start)
  const f2 = frame - first;
  const declareP = spring({
    frame: f2,
    fps,
    config: { damping: 14, stiffness: 90, mass: 1 },
  });
  const declareOp = interpolate(declareP, [0, 1], [0, 1]);

  const subP = spring({
    frame: f2 - 20,
    fps,
    config: { damping: 14, stiffness: 80, mass: 1 },
  });
  const subOp = interpolate(subP, [0, 1], [0, 1]);
  const subFade = interpolate(f2, [50, 70], [1, 0.35], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const mainP = spring({
    frame: f2 - 60,
    fps,
    config: { damping: 12, stiffness: 70, mass: 1.2 },
  });
  const mainOp = interpolate(mainP, [0, 1], [0, 1]);
  const mainScale = interpolate(mainP, [0, 1], [0.85, 1]);

  const underlineW = interpolate(f2, [85, 120], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill>
      {/* Phase 1: TurnMoment */}
      <AbsoluteFill style={{ opacity: aOp }}>
        <TurnMoment
          visualData={{
            board: visualData.board,
            turnIndex: visualData.turnIndex,
            claim: visualData.claim,
            actions: visualData.actions,
            winner: visualData.winner,
          }}
          accentColor={accentColor}
          startFrame={0}
        />
      </AbsoluteFill>

      {/* Phase 2: Essence message */}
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

          <div
            style={{
              fontFamily,
              fontSize: 40,
              fontWeight: 800,
              color: "#ffffff",
              opacity: declareOp,
              zIndex: 1,
              textShadow: `0 0 18px ${accentColor}44`,
              letterSpacing: "-0.02em",
            }}
          >
            이것이 <span style={{ color: accentColor }}>플로팅</span>입니다.
          </div>

          {visualData.essenceSub && (
            <div
              style={{
                fontFamily,
                fontSize: 42,
                fontWeight: 500,
                color: "rgba(255,255,255,0.6)",
                textDecoration: "line-through",
                textDecorationColor: "#ef4444",
                textDecorationThickness: 3,
                marginTop: 28,
                opacity: subOp * subFade,
                zIndex: 1,
              }}
            >
              {visualData.essenceSub}
            </div>
          )}

          <div
            style={{
              fontFamily,
              fontSize: 104,
              fontWeight: 900,
              color: accentColor,
              textAlign: "center",
              lineHeight: 1.2,
              letterSpacing: "-0.03em",
              whiteSpace: "pre-line",
              opacity: mainOp,
              transform: `scale(${mainScale})`,
              textShadow: `0 0 50px ${accentColor}88, 0 0 120px ${accentColor}44`,
              marginTop: 32,
              zIndex: 1,
            }}
          >
            {visualData.essenceText}
          </div>

          <div
            style={{
              marginTop: 30,
              width: `${underlineW}%`,
              maxWidth: 700,
              height: 6,
              background: `linear-gradient(90deg, ${accentColor}00, ${accentColor}, ${accentColor}00)`,
              borderRadius: 3,
              zIndex: 1,
            }}
          />
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
