import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

const GOLD = "#e8b84a";
const BLOCK_COUNT = 6;
const DOMINO_STAGGER = 20;
const DOMINO_FALL_START = 210; // ~37s in overall video (scene starts ~30s)

const BW = 80;
const BH = 180;
const GAP = 20;
const SIDE_W = 15;
const TOP_H = 10;

const COLORS = [
  { front: "#c0392b", side: "#7b241c", top: "#e74c3c" },
  { front: "#e8b84a", side: "#a07828", top: "#f5d78e" },
  { front: "#1a3a5c", side: "#0e2236", top: "#2c5a8a" },
  { front: "#6c3483", side: "#4a235a", top: "#8e44ad" },
  { front: "#1e6e3e", side: "#0e3e20", top: "#27ae60" },
  { front: "#6b2d3e", side: "#3e1a24", top: "#943b50" },
];

interface DominoEffectProps {
  visualData: any;
  accentColor: string;
}

export const DominoEffect: React.FC<DominoEffectProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Phase 1: "?" + question (0~90)
  const questionIn = spring({ frame: frame - 5, fps, config: { damping: 12, stiffness: 60, mass: 1 } });
  const qMarkOpacity = interpolate(frame, [80, 110], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const shrinkProg = interpolate(frame, [90, 130], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const questionFontSize = interpolate(shrinkProg, [0, 1], [90, 50]);
  const questionY = interpolate(shrinkProg, [0, 1], [480, 60]);
  const questionOpacity = interpolate(shrinkProg, [0, 1], [1, 0.6]);

  // Dominos appear standing from the start (after question shrinks)
  // Dominos appear at frame 208 (~37s in video)
  const dominoAppear = interpolate(frame, [200, 210], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Dominos FALL: each block starts as previous reaches ~45deg
  const fallProgs = Array.from({ length: BLOCK_COUNT }, (_, i) => {
    const startFrame = DOMINO_FALL_START + i * 6;
    const blockProgress = spring({
      frame: frame - startFrame,
      fps,
      config: { damping: 10, stiffness: 80, mass: 0.7 },
    });
    return blockProgress;
  });

  // Bottom text — appears early (after dominos appear standing)
  const textProg = spring({ frame: frame - 150, fps, config: { damping: 14, stiffness: 50, mass: 1 } });
  const subProg = spring({ frame: frame - 205, fps, config: { damping: 14, stiffness: 50, mass: 1 } });
  const underlineWidth = interpolate(frame, [215, 265], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const standingW = BLOCK_COUNT * (BW + SIDE_W) + (BLOCK_COUNT - 1) * GAP;
  const fallenExtra = BH - (BW + SIDE_W) / 2;
  const totalW = standingW + fallenExtra;

  return (
    <AbsoluteFill>
      {/* "?" mark */}
      <div
        style={{
          position: "absolute",
          top: 120,
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: questionIn * qMarkOpacity,
          transform: `scale(${interpolate(questionIn, [0, 1], [0.5, 1])})`,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            fontFamily,
            fontSize: 300,
            fontWeight: 900,
            color: GOLD,
            textShadow: `0 0 60px ${GOLD}66, 0 0 120px ${GOLD}33`,
            lineHeight: 1,
          }}
        >
          ?
        </div>
      </div>

      {/* Question text — shrinks up */}
      <div
        style={{
          position: "absolute",
          top: questionY,
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: questionIn * questionOpacity,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            fontFamily,
            fontSize: questionFontSize,
            fontWeight: 900,
            color: "#fff",
            textShadow: "0 0 40px rgba(255,255,255,0.2)",
          }}
        >
          왜 이렇게 흔한 스토리일까
        </div>
      </div>

      {/* Text area — center of screen */}
      <div
        style={{
          position: "absolute",
          top: "30%",
          left: 0,
          right: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 24,
        }}
      >
        <div
          style={{
            fontFamily,
            fontSize: 80,
            fontWeight: 900,
            color: GOLD,
            textAlign: "center",
            lineHeight: 1.3,
            opacity: textProg,
            transform: `translateY(${interpolate(textProg, [0, 1], [20, 0])}px)`,
            textShadow: `0 0 30px ${GOLD}44`,
          }}
        >
          처음에 기준 없이
          <br />
          시작했기 때문이다
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 10,
            opacity: subProg,
            transform: `translateY(${interpolate(subProg, [0, 1], [15, 0])}px)`,
          }}
        >
          <div
            style={{
              fontFamily,
              fontSize: 50,
              fontWeight: 600,
              color: "rgba(255,255,255,0.75)",
              textAlign: "center",
            }}
          >
            모든 결과는 첫 판단의 후속 비용
          </div>
          <div
            style={{
              width: `${underlineWidth}%`,
              maxWidth: 600,
              height: 4,
              background: `linear-gradient(90deg, ${GOLD}00, ${GOLD}, ${GOLD}00)`,
              borderRadius: 2,
              boxShadow: `0 0 12px ${GOLD}66`,
            }}
          />
        </div>
      </div>

      {/* Dominos — below "모든 결과는..." text */}
      <div
        style={{
          position: "absolute",
          top: "68%",
          left: "50%",
          transform: "translateX(-50%)",
          opacity: dominoAppear,
        }}
      >
        <div
          style={{
            position: "relative",
            width: totalW,
            height: BH + TOP_H + 10,
          }}
        >
          <div
            style={{
              position: "absolute",
              bottom: 0,
              left: -40,
              right: -40,
              height: 2,
              background: "rgba(255,255,255,0.08)",
            }}
          />

          {Array.from({ length: BLOCK_COUNT }, (_, i) => {
            const x = i * (BW + SIDE_W + GAP);
            const fallAngle = interpolate(fallProgs[i], [0, 1], [0, 85]);
            const c = COLORS[i];

            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: x,
                  bottom: 2,
                  width: BW + SIDE_W,
                  height: BH + TOP_H,
                  transformOrigin: "bottom center",
                  transform: `rotate(${fallAngle}deg)`,
                }}
              >
                <svg
                  width={BW + SIDE_W}
                  height={BH + TOP_H}
                  viewBox={`0 0 ${BW + SIDE_W} ${BH + TOP_H}`}
                >
                  <polygon
                    points={`${BW},${TOP_H} ${BW + SIDE_W},${2} ${BW + SIDE_W},${BH + 2} ${BW},${BH + TOP_H}`}
                    fill={c.side}
                  />
                  <polygon
                    points={`0,${TOP_H} ${SIDE_W},0 ${BW + SIDE_W},0 ${BW},${TOP_H}`}
                    fill={c.top}
                  />
                  <rect x="0" y={TOP_H} width={BW} height={BH} rx="3" fill={c.front} />
                  <rect
                    x="0" y={TOP_H} width={BW} height={BH} rx="3"
                    fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="1"
                  />
                </svg>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
