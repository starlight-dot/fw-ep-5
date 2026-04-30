import React from "react";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Background } from "./Background";
import { fontFamily } from "../Root";

interface SceneLayoutProps {
  backgroundColor: string;
  accentColor: string;
  sceneIndex?: number;
  totalScenes?: number;
  children: React.ReactNode;
}

export const SceneLayout: React.FC<SceneLayoutProps> = ({
  backgroundColor,
  accentColor,
  sceneIndex,
  totalScenes,
  children,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const safeDuration = Math.max(durationInFrames, 1);
  const progress = interpolate(frame, [0, safeDuration], [0, 100], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor }}>
      <Background backgroundColor={backgroundColor} accentColor={accentColor} />
      <AbsoluteFill>{children}</AbsoluteFill>

      {/* Progress bar with gradient + glowing dot */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          width: `${progress}%`,
          height: 6,
          background: `linear-gradient(90deg, ${accentColor}88, ${accentColor}, ${accentColor}cc)`,
        }}
      >
        <div
          style={{
            position: "absolute",
            right: 0,
            top: -3,
            width: 12,
            height: 12,
            borderRadius: "50%",
            backgroundColor: accentColor,
            boxShadow: `0 0 12px ${accentColor}`,
          }}
        />
      </div>

      {/* Scene counter pill */}
      {sceneIndex !== undefined && totalScenes !== undefined && (
        <div
          style={{
            position: "absolute",
            top: 30,
            right: 30,
            padding: "10px 22px",
            borderRadius: 20,
            background: "rgba(255,255,255,0.06)",
            border: "1px solid rgba(255,255,255,0.12)",
            backdropFilter: "blur(12px)",
            color: "rgba(255,255,255,0.6)",
            fontSize: 20,
            fontWeight: 600,
            fontFamily,
            letterSpacing: 1,
          }}
        >
          <span style={{ color: accentColor }}>{sceneIndex}</span> / {totalScenes}
        </div>
      )}
    </AbsoluteFill>
  );
};
