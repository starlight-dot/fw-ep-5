import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
  staticFile,
} from "remotion";
import { fontFamily } from "../../Root";

const GOLD = "#e8b84a";
const ACCENT = "#a78bfa";

const DECORATIONS = ["🔍", "⏳", "❌"];

interface MaximizerSceneProps {
  visualData: any;
  accentColor: string;
}

export const MaximizerScene: React.FC<MaximizerSceneProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const MOVE_START = 240;

  /* ── Definition animations (identical to Definition.tsx) ── */
  const termScale = spring({ frame, fps, config: { damping: 8, stiffness: 80, mass: 1.2 } });
  const underlineWidth = spring({ frame: frame - 12, fps, config: { damping: 15, stiffness: 100, mass: 1 } });

  const fullProgress = spring({ frame: frame - 20, fps, config: { damping: 20, stiffness: 100, mass: 1 } });
  const fullOpacity = interpolate(fullProgress, [0, 1], [0, 1]);
  const fullY = interpolate(fullProgress, [0, 1], [15, 0]);

  const defProgress = spring({ frame: frame - 35, fps, config: { damping: 20, stiffness: 100, mass: 1 } });
  const defOpacity = interpolate(defProgress, [0, 1], [0, 1]);
  const defY = interpolate(defProgress, [0, 1], [20, 0]);

  /* ── Move left ── */
  const moveProg = spring({ frame: frame - MOVE_START, fps, config: { damping: 18, stiffness: 40, mass: 1.2 } });
  const cardLeft = interpolate(moveProg, [0, 1], [50, 34]);

  /* ── Right side ── */
  const photoProg = spring({ frame: frame - (MOVE_START + 20), fps, config: { damping: 14, stiffness: 60, mass: 1 } });
  const bubbleProg = spring({ frame: frame - (MOVE_START + 55), fps, config: { damping: 10, stiffness: 80, mass: 1 } });

  const defLines = ["모든 선택지를 비교해 최선을 찾는 사람"];

  return (
    <AbsoluteFill>
      {/* === LEFT: Definition style card — slides left at MOVE_START === */}
      <div
        style={{
          position: "absolute",
          left: `${cardLeft}%`,
          top: "50%",
          transform: "translate(-50%, -50%)",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            padding: "0 40px",
          }}
        >
          {/* Term + decorations */}
          <div style={{ position: "relative" }}>
            {DECORATIONS.map((emoji, i) => {
              const positions = [
                { top: -30, left: -100 },
                { top: -40, right: -100 },
                { top: 20, left: -140 },
              ];
              const pos = positions[i % positions.length];
              const decoDelay = 10 + i * 5;
              const decoProg = spring({ frame: frame - decoDelay, fps, config: { damping: 8, stiffness: 120, mass: 0.8 } });
              const floatY = Math.sin((frame + i * 25) * 0.05) * 8;
              const floatX = Math.cos((frame + i * 15) * 0.04) * 5;
              return (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    fontSize: 40 + (i % 3) * 6,
                    ...pos,
                    transform: `scale(${interpolate(decoProg, [0, 1], [0, 1])}) translate(${floatX}px, ${floatY}px)`,
                    opacity: interpolate(decoProg, [0, 1], [0, 0.8]),
                    filter: `drop-shadow(0 0 10px ${ACCENT}44)`,
                  } as any}
                >
                  {emoji}
                </div>
              );
            })}
            <div
              style={{
                fontFamily,
                fontSize: 100,
                fontWeight: 800,
                letterSpacing: "-0.02em",
                transform: `scale(${termScale})`,
                textAlign: "center",
                background: `linear-gradient(135deg, #ffffff, ${ACCENT})`,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                filter: `drop-shadow(0 0 40px ${ACCENT}44)`,
              } as any}
            >
              Maximizer
            </div>
          </div>

          {/* Underline */}
          <div
            style={{
              width: interpolate(underlineWidth, [0, 1], [0, 280]),
              height: 6,
              background: `linear-gradient(90deg, ${ACCENT}00, ${ACCENT}, ${ACCENT}00)`,
              marginTop: 16,
              marginBottom: 16,
              borderRadius: 3,
              boxShadow: `0 0 20px ${ACCENT}88`,
            }}
          />

          {/* Definition box */}
          <div
            style={{
              position: "relative",
              background: "rgba(255,255,255,0.04)",
              border: `1px solid ${ACCENT}30`,
              borderRadius: 20,
              padding: "32px 56px",
              maxWidth: 700,
              backdropFilter: "blur(16px)",
              boxShadow: `0 0 40px ${ACCENT}10, inset 0 1px 0 rgba(255,255,255,0.06)`,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                position: "absolute",
                top: 0,
                left: "10%",
                width: "80%",
                height: 2,
                background: `linear-gradient(90deg, transparent, ${ACCENT}66, transparent)`,
              }}
            />
            {defLines.map((line, i) => (
              <div
                key={i}
                style={{
                  fontFamily,
                  fontSize: 30,
                  fontWeight: 500,
                  color: "rgba(255,255,255,0.85)",
                  lineHeight: 1.9,
                  textAlign: "center",
                  opacity: defOpacity,
                  transform: `translateY(${defY}px)`,
                }}
              >
                {line}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* === RIGHT: 사이먼 === */}
      <div
        style={{
          position: "absolute",
          right: "14%",
          top: "50%",
          transform: `translateY(-50%) translateX(${interpolate(photoProg, [0, 1], [50, 0])}px)`,
          opacity: photoProg,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 28,
          width: 560,
        }}
      >
        {/* Photo + info */}
        <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
          <div
            style={{
              width: 240,
              height: 240,
              borderRadius: "50%",
              overflow: "hidden",
              border: `4px solid ${GOLD}88`,
              boxShadow: `0 0 40px ${GOLD}22`,
              flexShrink: 0,
            }}
          >
            <img
              src={staticFile("사이먼.jpg")}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ fontFamily, fontSize: 42, fontWeight: 800, color: "#fff" }}>
              허버트 사이먼
            </div>
            <div style={{ fontFamily, fontSize: 24, fontWeight: 600, color: `${GOLD}cc` }}>
              노벨 경제학상 수상자
            </div>
          </div>
        </div>

        {/* Speech bubble */}
        <div
          style={{
            opacity: bubbleProg,
            transform: `scale(${interpolate(bubbleProg, [0, 1], [0.7, 1])})`,
            transformOrigin: "top center",
            position: "relative",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: -14,
              left: 70,
              width: 0,
              height: 0,
              borderLeft: "16px solid transparent",
              borderRight: "16px solid transparent",
              borderBottom: "16px solid rgba(255,255,255,0.1)",
            }}
          />
          <div
            style={{
              background: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(255,255,255,0.15)",
              borderRadius: 24,
              padding: "34px 44px",
              maxWidth: 540,
            }}
          >
            <div
              style={{
                fontFamily,
                fontSize: 34,
                fontWeight: 600,
                color: "rgba(255,255,255,0.85)",
                lineHeight: 1.7,
                textAlign: "center",
              }}
            >
              "이건 비현실적입니다."
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
