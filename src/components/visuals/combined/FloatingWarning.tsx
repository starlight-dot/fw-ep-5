import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../../Root";
import { Alert } from "../Alert";
import { getPhaseSplit, getCrossfade } from "./phaseHelper";

interface FloatingWarningProps {
  visualData: {
    warningTitle: string;
    warningText: string;
    badItems: string[];
    resolveText: string;
    resolveSub?: string;
    phaseRatio: number;
  };
  accentColor: string;
  audioDurationSec?: number;
}

export const FloatingWarning: React.FC<FloatingWarningProps> = ({
  visualData,
  accentColor,
  audioDurationSec,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const totalFrames = Math.ceil((audioDurationSec ?? 33) * fps);
  const { first } = getPhaseSplit(visualData.phaseRatio, totalFrames);
  const { first: aOp, second: bOp } = getCrossfade(frame, first, 8);

  const goldColor = "#e8b84a";

  const f2 = frame - first;
  const subP = spring({
    frame: f2,
    fps,
    config: { damping: 14, stiffness: 80, mass: 1 },
  });
  const subOp = interpolate(subP, [0, 1], [0, 1]);
  const subY = interpolate(subP, [0, 1], [14, 0]);

  const mainP = spring({
    frame: f2 - 25,
    fps,
    config: { damping: 12, stiffness: 70, mass: 1.2 },
  });
  const mainOp = interpolate(mainP, [0, 1], [0, 1]);
  const mainScale = interpolate(mainP, [0, 1], [0.85, 1]);

  const chipP = spring({
    frame: f2 - 50,
    fps,
    config: { damping: 10, stiffness: 100, mass: 1 },
  });
  const chipX = interpolate(chipP, [0, 1], [-120, 0]);
  const chipOp = interpolate(chipP, [0, 1], [0, 1]);

  return (
    <AbsoluteFill>
      {/* Phase 1: Warning alert */}
      <AbsoluteFill style={{ opacity: aOp }}>
        <Alert
          visualData={{
            icon: "⚠️",
            title: visualData.warningTitle,
            text: visualData.warningText,
            items: visualData.badItems,
          }}
          accentColor="#ef4444"
          startFrame={0}
        />
      </AbsoluteFill>

      {/* Phase 2: Resolve message */}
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
              background: `radial-gradient(circle, ${goldColor}18, transparent)`,
              filter: "blur(100px)",
              zIndex: 0,
            }}
          />

          {visualData.resolveSub && (
            <div
              style={{
                fontFamily,
                fontSize: 34,
                fontWeight: 500,
                color: "rgba(255,255,255,0.55)",
                textAlign: "center",
                marginBottom: 24,
                opacity: subOp,
                transform: `translateY(${subY}px)`,
                zIndex: 1,
                fontStyle: "italic",
              }}
            >
              {visualData.resolveSub}
            </div>
          )}

          <div
            style={{
              fontFamily,
              fontSize: 96,
              fontWeight: 900,
              color: goldColor,
              textAlign: "center",
              lineHeight: 1.25,
              letterSpacing: "-0.03em",
              whiteSpace: "pre-line",
              opacity: mainOp,
              transform: `scale(${mainScale})`,
              textShadow: `0 0 50px ${goldColor}88, 0 0 120px ${goldColor}44`,
              zIndex: 1,
            }}
          >
            {visualData.resolveText}
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              marginTop: 40,
              opacity: chipOp,
              transform: `translateX(${chipX}px)`,
              zIndex: 1,
            }}
          >
            {[0, 1, 2, 3, 4].map((i) => (
              <div
                key={i}
                style={{
                  width: 54,
                  height: 54,
                  borderRadius: "50%",
                  background: `radial-gradient(circle, ${goldColor}, ${goldColor}cc)`,
                  border: "3px solid rgba(255,255,255,0.85)",
                  boxShadow: `0 0 18px ${goldColor}88, inset 0 2px 4px rgba(255,255,255,0.4)`,
                  transform: `translateY(${-i * 4}px)`,
                }}
              />
            ))}
            <div
              style={{
                fontSize: 54,
                color: goldColor,
                marginLeft: 12,
                filter: `drop-shadow(0 0 8px ${goldColor}88)`,
              }}
            >
              ➡️
            </div>
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
