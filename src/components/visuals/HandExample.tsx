import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

interface Card {
  rank: string;
  suit: string;
  label?: string;
}

interface HandExampleProps {
  visualData: {
    hero: {
      position: string;
      cards: Card[];
    };
    flop: Card[];
    status: {
      pair: boolean;
      draw: boolean;
      label: string;
    };
    note: string;
  };
  accentColor: string;
  startFrame?: number;
}

const suitColor = (suit: string) =>
  suit === "♥" || suit === "♦" ? "#ef4444" : "#1a1a1a";

const PokerCard: React.FC<{
  card: Card;
  size?: "lg" | "md";
  revealProgress: number;
}> = ({ card, size = "md", revealProgress }) => {
  const w = size === "lg" ? 150 : 130;
  const h = size === "lg" ? 210 : 182;
  const rotateY = interpolate(revealProgress, [0, 1], [180, 0]);
  const scale = interpolate(revealProgress, [0, 1], [0.7, 1]);

  return (
    <div
      style={{
        width: w,
        height: h,
        perspective: 1000,
      }}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          position: "relative",
          transformStyle: "preserve-3d",
          transform: `rotateY(${rotateY}deg) scale(${scale})`,
        }}
      >
        {/* Front */}
        <div
          style={{
            position: "absolute",
            width: "100%",
            height: "100%",
            background: "linear-gradient(160deg, #fafafa, #e5e5e5)",
            border: "3px solid #ffffff",
            borderRadius: 12,
            backfaceVisibility: "hidden",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
            padding: 12,
          }}
        >
          <div
            style={{
              fontFamily,
              fontSize: size === "lg" ? 72 : 62,
              fontWeight: 900,
              color: suitColor(card.suit),
              lineHeight: 1,
            }}
          >
            {card.rank}
          </div>
          <div
            style={{
              fontSize: size === "lg" ? 72 : 62,
              color: suitColor(card.suit),
              lineHeight: 1,
              marginTop: 6,
            }}
          >
            {card.suit}
          </div>
        </div>
        {/* Back */}
        <div
          style={{
            position: "absolute",
            width: "100%",
            height: "100%",
            background: "linear-gradient(135deg, #1e3a5f, #0f172a)",
            border: "3px solid #e8b84a",
            borderRadius: 12,
            backfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div style={{ fontSize: 40, color: "#e8b84a", opacity: 0.4 }}>♠</div>
        </div>
      </div>
    </div>
  );
};

export const HandExample: React.FC<HandExampleProps> = ({
  visualData,
  accentColor,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame() - startFrame;
  const { fps } = useVideoConfig();

  const heroCardDelay = 10;
  const flopDelays = [90, 110, 130];
  const statusDelay = 175;
  const noteDelay = 220;

  const heroProgress = spring({
    frame: frame - heroCardDelay,
    fps,
    config: { damping: 14, stiffness: 70, mass: 1.2 },
  });

  const statusP = spring({
    frame: frame - statusDelay,
    fps,
    config: { damping: 14, stiffness: 80, mass: 1 },
  });
  const statusOp = interpolate(statusP, [0, 1], [0, 1]);

  const noteP = spring({
    frame: frame - noteDelay,
    fps,
    config: { damping: 14, stiffness: 75, mass: 1 },
  });
  const noteOp = interpolate(noteP, [0, 1], [0, 1]);
  const noteTranslateY = interpolate(noteP, [0, 1], [12, 0]);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 28,
        padding: "20px 40px",
      }}
    >
      {/* Hero section */}
      <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
        <div
          style={{
            padding: "8px 20px",
            background: accentColor,
            color: "#0f172a",
            fontFamily,
            fontSize: 22,
            fontWeight: 900,
            borderRadius: 999,
            letterSpacing: "0.1em",
          }}
        >
          HERO · {visualData.hero.position}
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          {visualData.hero.cards.map((c, i) => (
            <PokerCard key={i} card={c} revealProgress={heroProgress} />
          ))}
        </div>
      </div>

      {/* Flop section */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 12,
          padding: "24px 40px",
          borderRadius: 20,
          background: "rgba(16, 49, 32, 0.4)",
          border: "2px solid rgba(16, 185, 129, 0.3)",
        }}
      >
        <div
          style={{
            fontFamily,
            fontSize: 18,
            fontWeight: 700,
            color: "rgba(255,255,255,0.6)",
            letterSpacing: "0.2em",
          }}
        >
          FLOP
        </div>
        <div style={{ display: "flex", gap: 14 }}>
          {visualData.flop.map((c, i) => {
            const p = spring({
              frame: frame - flopDelays[i],
              fps,
              config: { damping: 14, stiffness: 70, mass: 1.2 },
            });
            return <PokerCard key={i} card={c} revealProgress={p} />;
          })}
        </div>
      </div>

      {/* Status */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 8,
          opacity: statusOp,
        }}
      >
        <div style={{ display: "flex", gap: 20 }}>
          <StatusItem text="페어 ❌" color="#ef4444" />
          <StatusItem text="드로우 ❌" color="#ef4444" />
        </div>
        <div
          style={{
            fontFamily,
            fontSize: 32,
            fontWeight: 800,
            color: "#ef4444",
            marginTop: 8,
            textShadow: `0 0 16px rgba(239,68,68,0.5)`,
          }}
        >
          {visualData.status.label}
        </div>
      </div>

      {/* Note */}
      <div
        style={{
          padding: "18px 36px",
          background: `linear-gradient(135deg, ${accentColor}22, ${accentColor}0a)`,
          border: `2px solid ${accentColor}`,
          borderRadius: 14,
          fontFamily,
          fontSize: 30,
          fontWeight: 800,
          color: accentColor,
          textShadow: `0 0 16px ${accentColor}55`,
          opacity: noteOp,
          transform: `translateY(${noteTranslateY}px)`,
          letterSpacing: "-0.02em",
        }}
      >
        {visualData.note}
      </div>
    </div>
  );
};

const StatusItem: React.FC<{ text: string; color: string }> = ({ text, color }) => (
  <div
    style={{
      padding: "8px 18px",
      background: "rgba(255,255,255,0.06)",
      border: `1px solid ${color}44`,
      borderRadius: 10,
      fontFamily,
      fontSize: 22,
      fontWeight: 700,
      color: "rgba(255,255,255,0.85)",
    }}
  >
    {text}
  </div>
);
