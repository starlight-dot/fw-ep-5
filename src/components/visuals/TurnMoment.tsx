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
}

interface TurnMomentProps {
  visualData: {
    board: Card[];
    turnIndex: number;
    claim: string;
    actions: Array<{ actor: string; action: string }>;
    winner: string;
  };
  accentColor: string;
  startFrame?: number;
}

const suitColor = (suit: string) =>
  suit === "♥" || suit === "♦" ? "#ef4444" : "#1a1a1a";

const BoardCard: React.FC<{
  card: Card;
  revealProgress: number;
  highlight?: boolean;
  accentColor: string;
}> = ({ card, revealProgress, highlight, accentColor }) => {
  const rotateY = interpolate(revealProgress, [0, 1], [180, 0]);
  const scale = interpolate(revealProgress, [0, 1], [0.6, highlight ? 1.08 : 1]);
  const lift = interpolate(revealProgress, [0, 1], [0, highlight ? -16 : 0]);

  return (
    <div
      style={{
        width: 130,
        height: 182,
        perspective: 1000,
        transform: `translateY(${lift}px)`,
        filter: highlight
          ? `drop-shadow(0 0 24px ${accentColor}aa)`
          : "none",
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
        <div
          style={{
            position: "absolute",
            width: "100%",
            height: "100%",
            background: "linear-gradient(160deg, #fafafa, #e5e5e5)",
            border: highlight ? `4px solid ${accentColor}` : "3px solid #ffffff",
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
              fontSize: 62,
              fontWeight: 900,
              color: suitColor(card.suit),
              lineHeight: 1,
            }}
          >
            {card.rank}
          </div>
          <div
            style={{
              fontSize: 62,
              color: suitColor(card.suit),
              lineHeight: 1,
              marginTop: 6,
            }}
          >
            {card.suit}
          </div>
        </div>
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
          }}
        />
      </div>
    </div>
  );
};

export const TurnMoment: React.FC<TurnMomentProps> = ({
  visualData,
  accentColor,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame() - startFrame;
  const { fps } = useVideoConfig();

  const TURN_REVEAL = 10;
  const CLAIM_IN = 75;
  const ACTION_BASE = 140;
  const WINNER_IN = ACTION_BASE + visualData.actions.length * 26 + 20;

  const claimP = spring({
    frame: frame - CLAIM_IN,
    fps,
    config: { damping: 12, stiffness: 90, mass: 1 },
  });
  const claimOp = interpolate(claimP, [0, 1], [0, 1]);
  const claimScale = interpolate(claimP, [0, 1], [0.85, 1]);

  const winnerP = spring({
    frame: frame - WINNER_IN,
    fps,
    config: { damping: 10, stiffness: 110, mass: 1 },
  });
  const winnerOp = interpolate(winnerP, [0, 1], [0, 1]);
  const winnerScale = interpolate(winnerP, [0, 1], [0.8, 1]);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 24,
        padding: "20px 40px",
      }}
    >
      {/* Board */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 12,
          padding: "22px 36px",
          borderRadius: 20,
          background: "rgba(16, 49, 32, 0.4)",
          border: "2px solid rgba(16, 185, 129, 0.3)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          {visualData.board.map((c, i) => {
            const isTurn = i === visualData.turnIndex;
            const delay = isTurn ? TURN_REVEAL : 0;
            const p = isTurn
              ? spring({
                  frame: frame - delay,
                  fps,
                  config: { damping: 14, stiffness: 70, mass: 1.2 },
                })
              : 1;
            return (
              <BoardCard
                key={i}
                card={c}
                revealProgress={p}
                highlight={isTurn}
                accentColor={accentColor}
              />
            );
          })}
        </div>
      </div>

      {/* Claim */}
      <div
        style={{
          padding: "14px 32px",
          background: `linear-gradient(135deg, ${accentColor}, ${accentColor}cc)`,
          borderRadius: 999,
          fontFamily,
          fontSize: 30,
          fontWeight: 900,
          color: "#0f172a",
          letterSpacing: "-0.01em",
          opacity: claimOp,
          transform: `scale(${claimScale})`,
          boxShadow: `0 0 30px ${accentColor}88`,
        }}
      >
        🏆 {visualData.claim}
      </div>

      {/* Actions */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 10,
          minWidth: 500,
        }}
      >
        {visualData.actions.map((a, i) => {
          const delay = ACTION_BASE + i * 26;
          const p = spring({
            frame: frame - delay,
            fps,
            config: { damping: 12, stiffness: 100, mass: 0.9 },
          });
          const op = interpolate(p, [0, 1], [0, 1]);
          const x = interpolate(p, [0, 1], [-20, 0]);
          const isBet = a.action === "BET";
          const isFold = a.action === "FOLD";
          return (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 20,
                padding: "10px 22px",
                background: isBet
                  ? `${accentColor}22`
                  : isFold
                    ? "rgba(239,68,68,0.15)"
                    : "rgba(255,255,255,0.05)",
                border: `1px solid ${isBet ? accentColor : isFold ? "rgba(239,68,68,0.4)" : "rgba(255,255,255,0.12)"}`,
                borderRadius: 10,
                opacity: op,
                transform: `translateX(${x}px)`,
              }}
            >
              <div
                style={{
                  fontFamily,
                  fontSize: 22,
                  fontWeight: 800,
                  color: "rgba(255,255,255,0.85)",
                  letterSpacing: "0.05em",
                }}
              >
                {a.actor}
              </div>
              <div
                style={{
                  fontFamily,
                  fontSize: 22,
                  fontWeight: 900,
                  color: isBet
                    ? accentColor
                    : isFold
                      ? "#ef4444"
                      : "rgba(255,255,255,0.7)",
                  letterSpacing: "0.1em",
                  textShadow: isBet ? `0 0 10px ${accentColor}66` : "none",
                }}
              >
                {a.action}
              </div>
            </div>
          );
        })}
      </div>

      {/* Winner */}
      <div
        style={{
          padding: "16px 40px",
          fontFamily,
          fontSize: 36,
          fontWeight: 900,
          color: accentColor,
          opacity: winnerOp,
          transform: `scale(${winnerScale})`,
          textShadow: `0 0 30px ${accentColor}99`,
          letterSpacing: "-0.01em",
        }}
      >
        💰 {visualData.winner}
      </div>
    </div>
  );
};
