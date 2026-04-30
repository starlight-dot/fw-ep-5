import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../../Root";
import { ExodusTimeline } from "../ExodusTimeline";
import { getPhaseSplit, getCrossfade } from "./phaseHelper";

interface IntroExodusProps {
  visualData: {
    hookLines: string[];
    bridge: string;
    steps: Array<{ icon: string; label: string; desc?: string }>;
    phaseRatio: number;
  };
  accentColor: string;
  audioDurationSec?: number;
}

export const IntroExodus: React.FC<IntroExodusProps> = ({
  visualData,
  accentColor,
  audioDurationSec,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const totalFrames = Math.ceil((audioDurationSec ?? 22) * fps);
  const { first } = getPhaseSplit(visualData.phaseRatio, totalFrames);
  const { first: p1Op, second: p2Op } = getCrossfade(frame, first, 8);

  // Phase 1: Hook (frame starts at 0)
  const LINE_DELAY = 35;
  const BRIDGE_DELAY = LINE_DELAY * visualData.hookLines.length + 20;
  const f1 = frame;

  // Phase 2: Timeline title
  const f2 = frame - first;
  const tlTitleP = spring({
    frame: f2,
    fps,
    config: { damping: 12, stiffness: 100, mass: 0.9 },
  });
  const tlTitleOp = interpolate(tlTitleP, [0, 1], [0, 1]);
  const tlTitleY = interpolate(tlTitleP, [0, 1], [12, 0]);

  return (
    <AbsoluteFill>
      {/* Phase 1: Hook */}
      <AbsoluteFill style={{ opacity: p1Op }}>
        <AbsoluteFill
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 24,
            padding: "0 80px",
          }}
        >
          {visualData.hookLines.map((line, i) => {
            const delay = i * LINE_DELAY;
            const p = spring({
              frame: f1 - delay,
              fps,
              config: { damping: 14, stiffness: 80, mass: 1 },
            });
            const op = interpolate(p, [0, 1], [0, 1]);
            const y = interpolate(p, [0, 1], [18, 0]);
            return (
              <div
                key={i}
                style={{
                  fontFamily,
                  fontSize: 54,
                  fontWeight: 700,
                  color: "rgba(255,255,255,0.85)",
                  textAlign: "center",
                  opacity: op,
                  transform: `translateY(${y}px)`,
                  letterSpacing: "-0.02em",
                  textShadow: "0 2px 12px rgba(0,0,0,0.6)",
                }}
              >
                {line}
              </div>
            );
          })}
          {visualData.bridge && (
            <>
              <div
                style={{
                  width: 180,
                  height: 2,
                  background: `linear-gradient(90deg, transparent, ${accentColor}88, transparent)`,
                  opacity: interpolate(
                    f1,
                    [BRIDGE_DELAY - 15, BRIDGE_DELAY],
                    [0, 1],
                    {
                      extrapolateLeft: "clamp",
                      extrapolateRight: "clamp",
                    },
                  ),
                  marginTop: 14,
                }}
              />
              <div
                style={{
                  fontFamily,
                  fontSize: 58,
                  fontWeight: 900,
                  color: accentColor,
                  textAlign: "center",
                  letterSpacing: "-0.02em",
                  opacity: interpolate(
                    f1,
                    [BRIDGE_DELAY, BRIDGE_DELAY + 25],
                    [0, 1],
                    {
                      extrapolateLeft: "clamp",
                      extrapolateRight: "clamp",
                    },
                  ),
                  transform: `translateY(${interpolate(
                    f1,
                    [BRIDGE_DELAY, BRIDGE_DELAY + 25],
                    [20, 0],
                    {
                      extrapolateLeft: "clamp",
                      extrapolateRight: "clamp",
                    },
                  )}px)`,
                  textShadow: `0 0 30px ${accentColor}66`,
                }}
              >
                {visualData.bridge}
              </div>
            </>
          )}
        </AbsoluteFill>
      </AbsoluteFill>

      {/* Phase 2: Timeline */}
      <AbsoluteFill style={{ opacity: p2Op }}>
        <AbsoluteFill
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "flex-start",
            padding: "80px 0 40px",
          }}
        >
          <div
            style={{
              fontFamily,
              fontSize: 56,
              fontWeight: 900,
              color: "#ffffff",
              textAlign: "center",
              opacity: tlTitleOp,
              transform: `translateY(${tlTitleY}px)`,
              letterSpacing: "-0.03em",
              textShadow: `0 0 30px ${accentColor}55`,
              marginBottom: 16,
            }}
          >
            출애굽기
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
            <ExodusTimeline
              visualData={{ steps: visualData.steps }}
              accentColor={accentColor}
              startFrame={first}
            />
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
