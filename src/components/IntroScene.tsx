import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { SceneLayout } from "./SceneLayout";
import { fontFamily } from "../Root";
import type { Scene } from "../schemas";

interface IntroSceneProps {
  scene: Scene;
}

const PARTICLES = Array.from({ length: 20 }).map((_, i) => ({
  x: (i * 173 + 30) % 100,
  y: (i * 137 + 15) % 100,
  size: 2 + (i % 3) * 2,
  speed: 0.15 + (i % 5) * 0.08,
  phase: i * 0.9,
}));

export const IntroScene: React.FC<IntroSceneProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Main title — zoom in fade in
  const titleAppear = spring({
    frame: frame - 8,
    fps,
    config: { damping: 12, stiffness: 50, mass: 1.3 },
  });
  const titleOpacity = interpolate(titleAppear, [0, 1], [0, 1]);
  const titleScale = interpolate(titleAppear, [0, 1], [0.8, 1]);

  // Subtitle
  const subAppear = spring({
    frame: frame - 35,
    fps,
    config: { damping: 14, stiffness: 70, mass: 1 },
  });
  const subOpacity = interpolate(subAppear, [0, 1], [0, 0.6]);
  const subY = interpolate(subAppear, [0, 1], [12, 0]);

  return (
    <SceneLayout
      backgroundColor={scene.backgroundColor}
      accentColor={scene.accentColor}
    >
      {/* Minimal particles */}
      <AbsoluteFill>
        {PARTICLES.map((p, i) => {
          const floatX = Math.sin(frame * p.speed * 0.06 + p.phase) * 4;
          const floatY = Math.cos(frame * p.speed * 0.05 + p.phase) * 3;
          const pOpacity = interpolate(
            frame, [5, 40], [0, 0.08],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          );
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: `${p.x + floatX}%`,
                top: `${p.y + floatY}%`,
                width: p.size,
                height: p.size,
                borderRadius: "50%",
                background: scene.accentColor,
                opacity: pOpacity,
              }}
            />
          );
        })}
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          padding: "0 100px",
        }}
      >
        {/* Main title */}
        <div
          style={{
            fontFamily,
            fontSize: 68,
            fontWeight: 900,
            color: "#ffffff",
            textAlign: "center",
            letterSpacing: "-0.02em",
            opacity: titleOpacity,
            transform: `scale(${titleScale})`,
            textShadow: `0 0 50px ${scene.accentColor}33, 0 4px 12px rgba(0,0,0,0.5)`,
            lineHeight: 1.2,
          }}
        >
          준비된 자가 무너지고 불리한 자가 살아남는 진짜 이유
        </div>

        {/* Gradient line */}
        <div
          style={{
            width: `${interpolate(frame, [20, 50], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}%`,
            maxWidth: 600,
            height: 6,
            background: `linear-gradient(90deg, ${scene.accentColor}00, ${scene.accentColor}, ${scene.accentColor}00)`,
            borderRadius: 3,
            marginTop: 30,
            marginBottom: 30,
          }}
        />

        {/* Subtitle */}
        <div
          style={{
            fontFamily,
            fontSize: 46,
            fontWeight: 400,
            color: "rgba(255,255,255,0.5)",
            textAlign: "center",
            opacity: subOpacity,
            transform: `translateY(${subY}px)`,
          }}
        >
          그 차이는 어디서 오는가
        </div>
      </AbsoluteFill>
    </SceneLayout>
  );
};
