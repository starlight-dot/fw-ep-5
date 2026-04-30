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

const EMOJI_LIST = [
  "🃏", "♠️", "♥️", "♦️", "♣️", "🎰", "💎", "👑",
];

const FLOATING_EMOJIS = Array.from({ length: 18 }).map((_, i) => ({
  emoji: EMOJI_LIST[i % EMOJI_LIST.length],
  x: (i * 151 + 7) % 90 + 5,
  y: (i * 113 + 23) % 80 + 10,
  size: 36 + (i % 4) * 11,
  speed: 0.08 + (i % 6) * 0.04,
  phase: i * 1.3,
  delay: i * 4,
}));

export const IntroScene: React.FC<IntroSceneProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Main title — zoom in fade in
  const titleAppear = spring({
    frame: frame - 8,
    fps,
    config: { damping: 10, stiffness: 70, mass: 1.3 },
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
      {/* Floating emoji particles */}
      <AbsoluteFill style={{ overflow: "hidden" }}>
        {FLOATING_EMOJIS.map((e, i) => {
          const floatX = Math.sin(frame * e.speed * 0.05 + e.phase) * 30;
          const floatY = Math.cos(frame * e.speed * 0.04 + e.phase) * 20;
          const rotate = Math.sin(frame * e.speed * 0.03 + e.phase) * 15;
          const appearProgress = spring({
            frame: frame - e.delay,
            fps,
            config: { damping: 12, stiffness: 40, mass: 1 },
          });
          const emojiOpacity = interpolate(appearProgress, [0, 1], [0, 0.4]);
          const emojiScale = interpolate(appearProgress, [0, 1], [0.3, 1]);
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: `${e.x}%`,
                top: `${e.y}%`,
                fontSize: e.size,
                opacity: emojiOpacity,
                transform: `translate(${floatX}px, ${floatY}px) rotate(${rotate}deg) scale(${emojiScale})`,
                filter: `drop-shadow(0 2px 8px rgba(0,0,0,0.3)) drop-shadow(0 0 15px ${scene.accentColor}44)`,
                pointerEvents: "none",
              }}
            >
              {e.emoji}
            </div>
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
            fontSize: 92,
            fontWeight: 900,
            color: "#ffffff",
            textAlign: "center",
            letterSpacing: "-0.02em",
            opacity: titleOpacity,
            transform: `scale(${titleScale})`,
            textShadow: `0 0 80px ${scene.accentColor}44, 0 0 160px ${scene.accentColor}22, 0 4px 12px rgba(0,0,0,0.5)`,
            lineHeight: 1.2,
            position: "relative",
            zIndex: 1,
          }}
        >
          {scene.title.split("\n").map((line, i) => (
            <div key={i}>{line}</div>
          ))}
        </div>

        {/* Gradient line */}
        <div
          style={{
            width: `${interpolate(frame, [20, 50], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}%`,
            maxWidth: 700,
            height: 10,
            background: `linear-gradient(90deg, ${scene.accentColor}00, ${scene.accentColor}, ${scene.accentColor}00)`,
            borderRadius: 5,
            boxShadow: `0 0 30px ${scene.accentColor}88`,
            marginTop: 30,
            marginBottom: 30,
          }}
        />

        {/* Subtitle */}
        <div
          style={{
            fontFamily,
            fontSize: 50,
            fontWeight: 400,
            color: "rgba(255,255,255,0.7)",
            textAlign: "center",
            opacity: subOpacity,
            transform: `translateY(${subY}px)`,
          }}
        >
          {(scene.subtitle || "").split("\n").map((line, i) => (
            <div key={i}>{line}</div>
          ))}
        </div>
      </AbsoluteFill>
    </SceneLayout>
  );
};
