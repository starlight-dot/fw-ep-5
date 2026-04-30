import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

interface Movie {
  title: string;
  englishTitle: string;
  lead: string;
  tag: string;
  emoji: string;
  color: string;
  badge?: string;
}

interface MoviePollProps {
  visualData: {
    question: string;
    movies: [Movie, Movie];
    bottomText?: string;
    firstDelaySec?: number;
    secondDelaySec?: number;
    bottomDelaySec?: number;
  };
  accentColor: string;
}

export const MoviePoll: React.FC<MoviePollProps> = ({
  visualData,
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const firstDelay = Math.round((visualData.firstDelaySec ?? 2.8) * fps);
  const secondDelay = Math.round((visualData.secondDelaySec ?? 5.8) * fps);
  const bottomDelay = Math.round((visualData.bottomDelaySec ?? 10.5) * fps);

  const [m1, m2] = visualData.movies;

  // Question speech bubble
  const qProgress = spring({
    frame: frame - 4,
    fps,
    config: { damping: 11, stiffness: 90, mass: 1.1 },
  });
  const qScale = interpolate(qProgress, [0, 1], [0.55, 1]);
  const qOpacity = interpolate(qProgress, [0, 1], [0, 1]);

  // Question fade out slightly when first movie appears
  const qFade = interpolate(
    frame,
    [firstDelay - 10, firstDelay + 8],
    [1, 0.55],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // First movie (Rounders)
  const firstP = spring({
    frame: frame - firstDelay,
    fps,
    config: { damping: 14, stiffness: 55, mass: 1.3 },
  });
  const firstOpacity = interpolate(firstP, [0, 1], [0, 1]);
  const firstX = interpolate(firstP, [0, 1], [-60, 0]);
  const firstScale = interpolate(firstP, [0, 1], [0.82, 1]);

  // First movie dims when second appears
  const firstDim = interpolate(
    frame,
    [secondDelay - 5, secondDelay + 20],
    [1, 0.55],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Second movie (Lucky You) — highlighted pick
  const secondP = spring({
    frame: frame - secondDelay,
    fps,
    config: { damping: 13, stiffness: 55, mass: 1.3 },
  });
  const secondOpacity = interpolate(secondP, [0, 1], [0, 1]);
  const secondX = interpolate(secondP, [0, 1], [60, 0]);
  const secondScale = interpolate(secondP, [0, 1], [0.82, 1]);

  // Second movie pulse glow
  const pulse = frame > secondDelay + 15
    ? 1 + Math.sin((frame - secondDelay) * 0.08) * 0.08
    : 1;

  // VS separator
  const vsP = spring({
    frame: frame - (secondDelay - 10),
    fps,
    config: { damping: 10, stiffness: 100, mass: 1 },
  });
  const vsScale = interpolate(vsP, [0, 1], [0, 1]);

  // Bottom text
  const botP = spring({
    frame: frame - bottomDelay,
    fps,
    config: { damping: 14, stiffness: 70, mass: 1 },
  });
  const botOpacity = interpolate(botP, [0, 1], [0, 1]);
  const botY = interpolate(botP, [0, 1], [20, 0]);

  const renderCard = (
    m: Movie,
    opacity: number,
    translateX: number,
    scale: number,
    dim: number,
    pulseMul: number,
    isHighlighted: boolean,
  ) => {
    return (
      <div
        style={{
          width: 420,
          opacity: opacity * dim,
          transform: `translateX(${translateX}px) scale(${scale * pulseMul})`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          position: "relative",
        }}
      >
        {/* Badge ribbon */}
        {m.badge && (
          <div
            style={{
              position: "absolute",
              top: -18,
              zIndex: 3,
              padding: "8px 20px",
              background: `linear-gradient(135deg, ${m.color}, ${m.color}cc)`,
              borderRadius: 999,
              border: `1.5px solid ${m.color}`,
              boxShadow: `0 0 20px ${m.color}88`,
              fontFamily,
              fontSize: 22,
              fontWeight: 800,
              color: "#fff",
              letterSpacing: "0.03em",
              whiteSpace: "nowrap",
            }}
          >
            {m.badge}
          </div>
        )}

        {/* Poster-like panel */}
        <div
          style={{
            width: "100%",
            height: 340,
            borderRadius: 20,
            background: `linear-gradient(160deg, ${m.color}28, ${m.color}08 60%, rgba(0,0,0,0.4))`,
            border: `2px solid ${isHighlighted ? m.color : `${m.color}55`}`,
            boxShadow: isHighlighted
              ? `0 0 50px ${m.color}55, inset 0 1px 0 rgba(255,255,255,0.08)`
              : `0 0 20px ${m.color}22, inset 0 1px 0 rgba(255,255,255,0.05)`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
            overflow: "hidden",
          }}
        >
          {/* Film strip perforations */}
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              bottom: 0,
              width: 22,
              background:
                "repeating-linear-gradient(180deg, rgba(0,0,0,0.55) 0 16px, transparent 16px 28px)",
              borderRight: `1px solid ${m.color}33`,
            }}
          />
          <div
            style={{
              position: "absolute",
              right: 0,
              top: 0,
              bottom: 0,
              width: 22,
              background:
                "repeating-linear-gradient(180deg, rgba(0,0,0,0.55) 0 16px, transparent 16px 28px)",
              borderLeft: `1px solid ${m.color}33`,
            }}
          />

          {/* Poster glow */}
          <div
            style={{
              position: "absolute",
              width: 260,
              height: 260,
              borderRadius: "50%",
              background: `radial-gradient(circle, ${m.color}33, transparent 70%)`,
              filter: "blur(20px)",
            }}
          />

          {/* Big emoji icon */}
          <div
            style={{
              fontSize: 180,
              lineHeight: 1,
              filter: `drop-shadow(0 8px 24px rgba(0,0,0,0.5)) drop-shadow(0 0 20px ${m.color}66)`,
              zIndex: 1,
            }}
          >
            {m.emoji}
          </div>

          {/* Corner accent */}
          <div
            style={{
              position: "absolute",
              top: 18,
              right: 30,
              fontFamily,
              fontSize: 16,
              fontWeight: 700,
              color: `${m.color}dd`,
              letterSpacing: "0.15em",
              zIndex: 2,
            }}
          >
            POKER FILM
          </div>
        </div>

        {/* Title block */}
        <div
          style={{
            marginTop: 22,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 6,
          }}
        >
          <div
            style={{
              fontFamily,
              fontSize: 54,
              fontWeight: 900,
              color: "#ffffff",
              letterSpacing: "-0.02em",
              textShadow: `0 0 30px ${m.color}66, 0 3px 10px rgba(0,0,0,0.6)`,
            }}
          >
            {m.title}
          </div>
          <div
            style={{
              fontFamily,
              fontSize: 22,
              fontWeight: 500,
              color: `${m.color}`,
              letterSpacing: "0.04em",
            }}
          >
            {m.englishTitle}
          </div>
          <div
            style={{
              fontFamily,
              fontSize: 24,
              fontWeight: 600,
              color: "rgba(255,255,255,0.75)",
              marginTop: 4,
            }}
          >
            {m.lead}
          </div>

          {/* Tag pill */}
          <div
            style={{
              marginTop: 14,
              padding: "8px 20px",
              borderRadius: 999,
              background: `${m.color}18`,
              border: `1px solid ${m.color}55`,
              fontFamily,
              fontSize: 22,
              fontWeight: 700,
              color: m.color,
              letterSpacing: "0.02em",
            }}
          >
            {m.tag}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
      }}
    >
      {/* Question bubble at top */}
      <div
        style={{
          position: "absolute",
          top: 10,
          transform: `scale(${qScale})`,
          opacity: qOpacity * qFade,
          zIndex: 5,
        }}
      >
        <div
          style={{
            position: "relative",
            padding: "22px 48px",
            borderRadius: 999,
            background: "linear-gradient(135deg, rgba(255,255,255,0.1), rgba(255,255,255,0.04))",
            border: `2px solid ${accentColor}66`,
            boxShadow: `0 0 40px ${accentColor}33, inset 0 1px 0 rgba(255,255,255,0.08)`,
            backdropFilter: "blur(16px)",
            display: "flex",
            alignItems: "center",
            gap: 18,
          }}
        >
          <div
            style={{
              fontSize: 50,
              lineHeight: 1,
              filter: `drop-shadow(0 0 14px ${accentColor}aa)`,
            }}
          >
            🎬
          </div>
          <div
            style={{
              fontFamily,
              fontSize: 40,
              fontWeight: 800,
              color: "#ffffff",
              letterSpacing: "-0.01em",
              whiteSpace: "nowrap",
            }}
          >
            {visualData.question}
          </div>
          <div
            style={{
              fontFamily,
              fontSize: 56,
              fontWeight: 900,
              color: accentColor,
              lineHeight: 1,
              textShadow: `0 0 24px ${accentColor}aa`,
            }}
          >
            ?
          </div>
          {/* Tail */}
          <div
            style={{
              position: "absolute",
              bottom: -18,
              left: "50%",
              transform: "translateX(-50%)",
              width: 0,
              height: 0,
              borderLeft: "18px solid transparent",
              borderRight: "18px solid transparent",
              borderTop: `18px solid ${accentColor}66`,
            }}
          />
        </div>
      </div>

      {/* Movie cards row */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 50,
          marginTop: 80,
        }}
      >
        {renderCard(m1, firstOpacity, firstX, firstScale, firstDim, 1, false)}

        {/* VS badge */}
        <div
          style={{
            transform: `scale(${vsScale})`,
            fontFamily,
            fontSize: 72,
            fontWeight: 900,
            color: "rgba(255,255,255,0.85)",
            textShadow: `0 0 30px ${accentColor}66`,
            letterSpacing: "0.08em",
          }}
        >
          VS
        </div>

        {renderCard(m2, secondOpacity, secondX, secondScale, 1, pulse, true)}
      </div>

      {/* Bottom message */}
      {visualData.bottomText && (
        <div
          style={{
            position: "absolute",
            bottom: 30,
            opacity: botOpacity,
            transform: `translateY(${botY}px)`,
            fontFamily,
            fontSize: 40,
            fontWeight: 800,
            color: "#ffffff",
            textAlign: "center",
            textShadow: `0 0 30px ${accentColor}88, 0 2px 8px rgba(0,0,0,0.6)`,
            letterSpacing: "-0.01em",
          }}
        >
          {visualData.bottomText}
        </div>
      )}
    </div>
  );
};
