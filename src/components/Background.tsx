import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

interface BackgroundProps {
  backgroundColor: string;
  accentColor: string;
}

export const Background: React.FC<BackgroundProps> = ({
  backgroundColor,
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const time = frame / fps;

  // Layer 1: Slow large blurred orbs
  const orbs = useMemo(() => {
    return Array.from({ length: 6 }, (_, i) => ({
      id: i,
      x: (i * 31 + 15) % 100,
      y: (i * 47 + 10) % 100,
      size: 60 + (i % 3) * 30,
      speed: 0.08 + (i % 4) * 0.03,
      phase: i * 1.7,
      baseOpacity: 0.03 + (i % 3) * 0.015,
    }));
  }, []);

  // Layer 2: Fast small twinkling dots
  const dots = useMemo(() => {
    return Array.from({ length: 20 }, (_, i) => ({
      id: i,
      x: (i * 137.5) % 100,
      y: (i * 73.3) % 100,
      size: 2 + (i % 3) * 2,
      speed: 0.3 + (i % 4) * 0.15,
      phase: i * 0.9,
      delay: i * 0.5,
      isStar: i % 5 === 0,
    }));
  }, []);

  return (
    <AbsoluteFill>
      {/* Dual radial gradient background */}
      <div
        style={{
          position: "absolute",
          width: "100%",
          height: "100%",
          background: backgroundColor,
        }}
      />
      <div
        style={{
          position: "absolute",
          width: "100%",
          height: "100%",
          background: `radial-gradient(ellipse at 20% 50%, ${accentColor}18 0%, transparent 60%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          width: "100%",
          height: "100%",
          background: `radial-gradient(ellipse at 80% 20%, ${accentColor}10 0%, transparent 50%)`,
        }}
      />

      {/* Layer 1: Large blurred orbs */}
      {orbs.map((orb) => {
        const floatX = Math.sin(time * orb.speed + orb.phase) * 40;
        const floatY = Math.cos(time * orb.speed * 0.7 + orb.phase) * 30;
        return (
          <div
            key={`orb-${orb.id}`}
            style={{
              position: "absolute",
              left: `${orb.x}%`,
              top: `${orb.y}%`,
              width: orb.size,
              height: orb.size,
              borderRadius: "50%",
              backgroundColor: accentColor,
              opacity: orb.baseOpacity,
              filter: "blur(40px)",
              transform: `translate(${floatX}px, ${floatY}px)`,
            }}
          />
        );
      })}

      {/* Layer 2: Small twinkling dots */}
      {dots.map((dot) => {
        const yOffset = ((time * dot.speed * 40 + dot.y * 10.8) % 1200) - 100;
        const xOffset = dot.x * 19.2 + Math.sin((time + dot.delay) * 0.6) * 30;
        const twinkle = Math.sin(frame * 0.08 + dot.phase) * 0.5 + 0.5;
        const opacity = interpolate(twinkle, [0, 1], [0.08, 0.3]);

        return (
          <div
            key={`dot-${dot.id}`}
            style={{
              position: "absolute",
              left: xOffset,
              top: 1080 - yOffset,
              width: dot.size,
              height: dot.size,
              borderRadius: dot.isStar ? 0 : "50%",
              clipPath: dot.isStar
                ? "polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)"
                : undefined,
              backgroundColor: accentColor,
              opacity,
              boxShadow: opacity > 0.2 ? `0 0 6px ${accentColor}66` : undefined,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
