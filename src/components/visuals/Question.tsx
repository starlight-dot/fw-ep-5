import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

interface CharacterBubble {
  emoji: string;
  text: string;
  color?: string;
}

interface QuestionProps {
  visualData: {
    question: string;
    icon?: string;
    subLabel?: string;
    crossDelaySec?: number;
    backgroundImage?: string;
    characters?: [CharacterBubble, CharacterBubble];
  };
  accentColor: string;
}

export const Question: React.FC<QuestionProps> = ({ visualData, accentColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (visualData.characters) {
    return (
      <DilemmaLayout
        characters={visualData.characters}
        question={visualData.question}
        accentColor={accentColor}
      />
    );
  }

  const iconBounce = spring({
    frame: frame - 5,
    fps,
    config: { damping: 8, stiffness: 120, mass: 1.2 },
  });
  const iconScale = interpolate(iconBounce, [0, 1], [0, 1]);

  const totalChars = visualData.question.length;
  const textDoneFrame = 20 + Math.ceil(totalChars / 1.2) + 10;
  const pulse1 = spring({ frame: frame - textDoneFrame, fps, config: { damping: 6, stiffness: 150, mass: 1 } });
  const pulse2 = spring({ frame: frame - (textDoneFrame + 12), fps, config: { damping: 6, stiffness: 150, mass: 1 } });
  const pulse3 = spring({ frame: frame - (textDoneFrame + 24), fps, config: { damping: 6, stiffness: 150, mass: 1 } });
  const pulseScale = frame >= textDoneFrame
    ? 1 + 0.12 * (
        Math.sin(pulse1 * Math.PI) +
        Math.sin(pulse2 * Math.PI) +
        Math.sin(pulse3 * Math.PI)
      )
    : 1;

  const lines = visualData.question.split("\n");

  const subLabelDelay = Math.round(5 * fps);
  const subLabelOpacity = interpolate(frame, [subLabelDelay, subLabelDelay + fps * 0.5], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const crossDelay = subLabelDelay + (visualData.crossDelaySec ?? 1) * fps;
  const crossProgress = spring({
    frame: frame - crossDelay,
    fps,
    config: { damping: 10, stiffness: 150, mass: 0.8 },
  });

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        gap: 30,
      }}
    >
      <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
        <div
          style={{
            fontSize: 300,
            fontWeight: 800,
            color: accentColor,
            transform: `scale(${iconScale * pulseScale})`,
            textShadow: `0 0 30px ${accentColor}44, 0 0 60px ${accentColor}22`,
            fontFamily,
            lineHeight: 1,
          }}
        >
          {visualData.icon || "?"}
        </div>

        {visualData.subLabel && (
          <div style={{ position: "relative", display: "inline-block" }}>
            <div
              style={{
                fontFamily,
                fontSize: 54,
                fontWeight: 700,
                color: "rgba(255,255,255,0.9)",
                textAlign: "center",
                opacity: subLabelOpacity,
              }}
            >
              {visualData.subLabel}
            </div>

            {crossProgress > 0 && (
              <svg
                viewBox="0 0 200 60"
                style={{
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  width: "120%",
                  height: "120%",
                  transform: "translate(-50%, -50%)",
                  opacity: crossProgress,
                }}
              >
                <line
                  x1="10" y1="8"
                  x2={interpolate(crossProgress, [0, 1], [10, 190])}
                  y2={interpolate(crossProgress, [0, 1], [8, 52])}
                  stroke="#ef4444"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
                <line
                  x1="190" y1="8"
                  x2={interpolate(crossProgress, [0, 1], [190, 10])}
                  y2={interpolate(crossProgress, [0, 1], [8, 52])}
                  stroke="#ef4444"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
              </svg>
            )}
          </div>
        )}
      </div>

      {lines.map((line, i) => {
        const charCount = lines.slice(0, i).join("").length;
        const visibleChars = Math.max(
          0,
          Math.floor((frame - 20) * 1.2) - charCount
        );
        const displayText = line.slice(0, visibleChars);

        return (
          <div
            key={i}
            style={{
              fontFamily,
              fontSize: 64,
              fontWeight: 700,
              color: "#ffffff",
              textAlign: "center",
              letterSpacing: "-0.01em",
              minHeight: 70,
            }}
          >
            {displayText}
            {visibleChars < line.length && visibleChars > 0 && (
              <span
                style={{
                  opacity: Math.sin(frame * 0.3) > 0 ? 1 : 0,
                  color: accentColor,
                }}
              >
                |
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
};

/* ── Dilemma: center ?+title with characters on sides ── */

function CharacterSide({
  character,
  side,
  appearProgress,
  bubbleProgress,
  floatY,
  accentColor,
}: {
  character: CharacterBubble;
  side: "left" | "right";
  appearProgress: number;
  bubbleProgress: number;
  floatY: number;
  accentColor: string;
}) {
  const color = character.color || accentColor;
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        width: 400,
        opacity: interpolate(appearProgress, [0, 1], [0, 1]),
        transform: `translateX(${interpolate(appearProgress, [0, 1], [side === "left" ? -80 : 80, 0])}px) scale(${interpolate(appearProgress, [0, 1], [0.8, 1])})`,
      }}
    >
      {/* Speech bubble */}
      <div
        style={{
          position: "relative",
          background: "linear-gradient(135deg, rgba(255,255,255,0.08), rgba(255,255,255,0.03))",
          backdropFilter: "blur(16px)",
          border: `1.5px solid ${color}50`,
          boxShadow: `0 0 30px ${color}20`,
          borderRadius: 28,
          padding: "28px 36px",
          marginBottom: 18,
          opacity: interpolate(bubbleProgress, [0, 1], [0, 1]),
          transform: `scale(${interpolate(bubbleProgress, [0, 1], [0.5, 1])})`,
          transformOrigin: "bottom center",
        }}
      >
        <div
          style={{
            fontFamily,
            fontSize: 34,
            fontWeight: 500,
            color: "rgba(255,255,255,0.85)",
            lineHeight: 1.5,
            textAlign: "center",
            whiteSpace: "pre-line",
          }}
        >
          {character.text}
        </div>
        <div
          style={{
            position: "absolute",
            bottom: -13,
            left: "50%",
            transform: "translateX(-50%)",
            width: 0,
            height: 0,
            borderLeft: "13px solid transparent",
            borderRight: "13px solid transparent",
            borderTop: `13px solid ${color}50`,
          }}
        />
      </div>

      {/* Emoji */}
      <div
        style={{
          fontSize: 130,
          lineHeight: 1,
          transform: `translateY(${floatY}px)`,
          filter: "drop-shadow(0 8px 20px rgba(0,0,0,0.5))",
        }}
      >
        {character.emoji}
      </div>
    </div>
  );
}

function DilemmaLayout({
  characters,
  question,
  accentColor,
}: {
  characters: [CharacterBubble, CharacterBubble];
  question: string;
  accentColor: string;
}) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Center ? icon
  const iconBounce = spring({
    frame: frame - 5,
    fps,
    config: { damping: 8, stiffness: 120, mass: 1.2 },
  });
  const iconScale = interpolate(iconBounce, [0, 1], [0, 1]);

  // Question typewriter
  const questionLines = question.split("\n");
  const totalChars = question.replace(/\n/g, "").length;
  const textDoneFrame = 20 + Math.ceil(totalChars / 1.2) + 10;

  // Pulse after text done
  const pulse1 = spring({ frame: frame - textDoneFrame, fps, config: { damping: 6, stiffness: 150, mass: 1 } });
  const pulse2 = spring({ frame: frame - (textDoneFrame + 12), fps, config: { damping: 6, stiffness: 150, mass: 1 } });
  const pulse3 = spring({ frame: frame - (textDoneFrame + 24), fps, config: { damping: 6, stiffness: 150, mass: 1 } });
  const pulseScale = frame >= textDoneFrame
    ? 1 + 0.1 * (Math.sin(pulse1 * Math.PI) + Math.sin(pulse2 * Math.PI) + Math.sin(pulse3 * Math.PI))
    : 1;

  // Characters appear at 6s and 8s (matching narration flow)
  const leftStartFrame = 3 * fps;
  const rightStartFrame = 5 * fps;
  const leftAppear = spring({ frame: frame - leftStartFrame, fps, config: { damping: 10, stiffness: 60, mass: 1.2 } });
  const rightAppear = spring({ frame: frame - rightStartFrame, fps, config: { damping: 10, stiffness: 60, mass: 1.2 } });
  const leftBubble = spring({ frame: frame - (leftStartFrame + 10), fps, config: { damping: 12, stiffness: 80, mass: 1 } });
  const rightBubble = spring({ frame: frame - (rightStartFrame + 10), fps, config: { damping: 12, stiffness: 80, mass: 1 } });

  const leftFloat = Math.sin(frame * 0.04) * 5;
  const rightFloat = Math.sin(frame * 0.04 + 2) * 5;

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        gap: 40,
      }}
    >
      {/* Left character */}
      <CharacterSide
        character={characters[0]}
        side="left"
        appearProgress={leftAppear}
        bubbleProgress={leftBubble}
        floatY={leftFloat}
        accentColor={accentColor}
      />

      {/* Center: ? icon + question text */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          flex: "0 0 auto",
          gap: 20,
          position: "relative",
        }}
      >
        {/* Radial glow behind ? */}
        <div
          style={{
            position: "absolute",
            top: -40,
            width: 300,
            height: 300,
            borderRadius: "50%",
            background: `radial-gradient(circle, ${accentColor}20, transparent)`,
            filter: "blur(40px)",
          }}
        />
        <div
          style={{
            fontSize: 300,
            fontWeight: 800,
            color: accentColor,
            transform: `scale(${iconScale * pulseScale})`,
            textShadow: `0 0 30px ${accentColor}44, 0 0 60px ${accentColor}22`,
            fontFamily,
            lineHeight: 1,
            position: "relative",
            zIndex: 1,
          }}
        >
          ?
        </div>

        {questionLines.map((line, i) => {
          const charCount = questionLines.slice(0, i).join("").length;
          const visibleChars = Math.max(0, Math.floor((frame - 20) * 1.2) - charCount);
          const displayText = line.slice(0, visibleChars);
          return (
            <div
              key={i}
              style={{
                fontFamily,
                fontSize: 64,
                fontWeight: 700,
                color: "#ffffff",
                textAlign: "center",
                letterSpacing: "-0.01em",
                minHeight: 72,
              }}
            >
              {displayText}
              {visibleChars < line.length && visibleChars > 0 && (
                <span style={{ opacity: Math.sin(frame * 0.3) > 0 ? 1 : 0, color: accentColor }}>|</span>
              )}
            </div>
          );
        })}
      </div>

      {/* Right character */}
      <CharacterSide
        character={characters[1]}
        side="right"
        appearProgress={rightAppear}
        bubbleProgress={rightBubble}
        floatY={rightFloat}
        accentColor={accentColor}
      />
    </div>
  );
}
