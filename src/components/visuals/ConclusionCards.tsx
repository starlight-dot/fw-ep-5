import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

const GOLD = "#e8b84a";

interface ConclusionCardsProps {
  visualData: {
    cards: Array<{
      icon: string;
      title: string;
      description: string;
    }>;
    mainText?: string;
    highlightWord?: string;
    highlightColor: string;
    subText?: string;
  };
  accentColor: string;
}

export const ConclusionCards: React.FC<ConclusionCardsProps> = ({
  visualData,
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cards = visualData.cards;
  const highlightColor = visualData.highlightColor || accentColor;

  // Card 1: slide from left
  const card1Prog = spring({ frame: frame - 15, fps, config: { damping: 14, stiffness: 50, mass: 1.2 } });
  // Card 2: slide from right
  const card2Prog = spring({ frame: frame - 35, fps, config: { damping: 14, stiffness: 50, mass: 1.2 } });
  // Plus sign
  const plusProg = spring({ frame: frame - 55, fps, config: { damping: 10, stiffness: 80, mass: 1 } });
  // "= 핸드레인지의 본질"
  const eqProg = spring({ frame: frame - 90, fps, config: { damping: 12, stiffness: 50, mass: 1.3 } });
  // Sub text
  const subProg = spring({ frame: frame - 130, fps, config: { damping: 15, stiffness: 60, mass: 1 } });
  // Underline
  const underlineWidth = interpolate(frame, [140, 190], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const cardProgs = [card1Prog, card2Prog];
  const slideDirections = [-80, 80]; // left card from left, right card from right

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        padding: "0 40px",
        gap: 28,
      }}
    >
      {/* Cards + plus row */}
      <div
        style={{
          display: "flex",
          gap: 24,
          justifyContent: "center",
          alignItems: "center",
          width: "100%",
          maxWidth: 1400,
        }}
      >
        {cards.map((card, i) => {
          const p = cardProgs[i] ?? card1Prog;
          const slideX = slideDirections[i] ?? 0;
          return (
            <React.Fragment key={i}>
              <div
                style={{
                  width: 480,
                  position: "relative",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 18,
                  padding: "44px 36px",
                  borderRadius: 28,
                  background: "linear-gradient(135deg, rgba(255,255,255,0.07), rgba(255,255,255,0.02))",
                  border: "1px solid rgba(255,255,255,0.12)",
                  backdropFilter: "blur(20px)",
                  boxShadow: `0 0 40px ${highlightColor}15`,
                  opacity: interpolate(p, [0, 1], [0, 1]),
                  transform: `translateX(${interpolate(p, [0, 1], [slideX, 0])}px) scale(${interpolate(p, [0, 1], [0.85, 1])})`,
                  overflow: "hidden",
                }}
              >
                {/* Top accent line */}
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    height: 3,
                    background: highlightColor,
                    borderRadius: "3px 3px 0 0",
                    opacity: 0.8,
                  }}
                />
                {/* Icon */}
                <div
                  style={{
                    width: 110,
                    height: 110,
                    borderRadius: "50%",
                    background: `${highlightColor}18`,
                    boxShadow: `0 0 30px ${highlightColor}30`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 72,
                    lineHeight: 1,
                  }}
                >
                  {card.icon}
                </div>
                <div
                  style={{
                    fontFamily,
                    fontSize: 44,
                    fontWeight: 800,
                    color: highlightColor,
                    textShadow: `0 0 20px ${highlightColor}66`,
                  }}
                >
                  {card.title}
                </div>
                <div
                  style={{
                    fontFamily,
                    fontSize: 28,
                    fontWeight: 500,
                    color: "rgba(255,255,255,0.85)",
                    textAlign: "center",
                    lineHeight: 1.5,
                    whiteSpace: "pre-line",
                  }}
                >
                  {card.description}
                </div>
              </div>

              {/* Plus sign between cards */}
              {i === 0 && cards.length > 1 && (
                <div
                  style={{
                    opacity: plusProg,
                    transform: `scale(${interpolate(plusProg, [0, 1], [0.3, 1])})`,
                    flexShrink: 0,
                  }}
                >
                  <div
                    style={{
                      fontFamily,
                      fontSize: 80,
                      fontWeight: 900,
                      color: GOLD,
                      textShadow: `0 0 30px ${GOLD}66, 0 0 60px ${GOLD}33`,
                      lineHeight: 1,
                    }}
                  >
                    +
                  </div>
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Bottom sub text + underline */}
      {visualData.subText && (
        <div
          style={{
            opacity: eqProg,
            transform: `translateY(${interpolate(eqProg, [0, 1], [15, 0])}px)`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 12,
            marginTop: 20,
          }}
        >
          <div
            style={{
              fontFamily,
              fontSize: 46,
              fontWeight: 800,
              color: GOLD,
              textAlign: "center",
              lineHeight: 1.6,
              textShadow: `0 0 24px ${GOLD}44`,
            }}
          >
            {visualData.subText}
          </div>
          <div
            style={{
              width: `${underlineWidth}%`,
              maxWidth: 700,
              height: 4,
              background: `linear-gradient(90deg, ${GOLD}00, ${GOLD}, ${GOLD}00)`,
              borderRadius: 2,
              boxShadow: `0 0 16px ${GOLD}66`,
            }}
          />
        </div>
      )}
    </div>
  );
};
