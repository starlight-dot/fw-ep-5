import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

const RANKS = ["A","K","Q","J","T","9","8","7","6","5","4","3","2"];

const RANGE = [
  [1,1,1,1,1,1,1,1,1,1,1,1,1],
  [1,1,1,1,1,1,1,1,1,1,0,0,0],
  [1,1,1,1,1,1,1,0,0,0,0,0,0],
  [1,1,1,1,1,1,1,0,0,0,0,0,0],
  [1,1,1,1,1,1,1,0,0,0,0,0,0],
  [1,0,0,0,0,1,1,1,0,0,0,0,0],
  [0,0,0,0,0,0,1,1,1,0,0,0,0],
  [0,0,0,0,0,0,0,1,1,1,0,0,0],
  [0,0,0,0,0,0,0,0,1,1,1,0,0],
  [0,0,0,0,0,0,0,0,0,1,1,0,0],
  [0,0,0,0,0,0,0,0,0,0,1,1,0],
  [0,0,0,0,0,0,0,0,0,0,0,1,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,1],
];

function getHandName(r: number, c: number): string {
  if (r === c) return RANKS[r] + RANKS[c];
  if (r < c) return RANKS[r] + RANKS[c] + "s";
  return RANKS[c] + RANKS[r] + "o";
}

const CELL = 50;
const GAP = 2;
const CW = CELL + GAP;
const LABEL_W = 28;
const GOLD = "#e8b84a";

// Bracket: staircase tracing right edge of gold zone
const BM = 6;
const bx = (col: number) => LABEL_W + GAP + (col + 1) * CW - GAP + BM;
const by = (row: number) => 24 + row * CW;

const BRACKET_D = [
  `M ${bx(12)} ${by(0) - BM}`,
  `L ${bx(12)} ${by(1)}`,
  `L ${bx(9)} ${by(1)}`,
  `L ${bx(9)} ${by(2)}`,
  `L ${bx(6)} ${by(2)}`,
  `L ${bx(6)} ${by(5)}`,
  `L ${bx(7)} ${by(5)}`,
  `L ${bx(7)} ${by(6)}`,
  `L ${bx(8)} ${by(6)}`,
  `L ${bx(8)} ${by(7)}`,
  `L ${bx(9)} ${by(7)}`,
  `L ${bx(9)} ${by(8)}`,
  `L ${bx(10)} ${by(8)}`,
  `L ${bx(10)} ${by(10)}`,
  `L ${bx(11)} ${by(10)}`,
  `L ${bx(11)} ${by(12)}`,
  `L ${bx(12)} ${by(12)}`,
  `L ${bx(12)} ${by(12) + CELL + BM}`,
].join(" ");

const BRACKET_LEN = 1400;

interface HandRangeMatrixProps {
  visualData: any;
  accentColor: string;
}

export const HandRangeMatrix: React.FC<HandRangeMatrixProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Timeline:
  // 0-116: grid cells wave in (centered, large)
  // 130-210: bracket draws while grid stays centered
  // 230+: grid slides left, then right text appears

  const BRACKET_START = 130;
  const BRACKET_END = 210;
  const MOVE_START = 230;

  // Bracket draw-in (while grid is still centered)
  const bracketOffset = interpolate(
    frame,
    [BRACKET_START, BRACKET_END],
    [BRACKET_LEN, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  // Labels appear as bracket finishes
  const labelProg = spring({
    frame: frame - (BRACKET_END - 10),
    fps,
    config: { damping: 14, stiffness: 60, mass: 1 },
  });

  // Phase: center large → slide left + shrink (after bracket done)
  const moveProgress = spring({
    frame: frame - MOVE_START,
    fps,
    config: { damping: 18, stiffness: 40, mass: 1.2 },
  });
  const gridScale = interpolate(moveProgress, [0, 1], [1.1, 0.78]);
  const gridLeft = interpolate(moveProgress, [0, 1], [50, 28]);

  // Right text (after grid settles)
  const textProg = spring({
    frame: frame - (MOVE_START + 40),
    fps,
    config: { damping: 16, stiffness: 45, mass: 1 },
  });

  return (
    <AbsoluteFill>
      {/* Grid wrapper — animated position & scale */}
      <div
        style={{
          position: "absolute",
          left: `${gridLeft}%`,
          top: "49%",
          transform: `translate(-50%, -50%) scale(${gridScale})`,
          transformOrigin: "center center",
        }}
      >
        {/* Column headers */}
        <div
          style={{
            display: "flex",
            marginLeft: LABEL_W + GAP,
            gap: GAP,
          }}
        >
          {RANKS.map((r, i) => (
            <div
              key={i}
              style={{
                width: CELL,
                textAlign: "center",
                fontFamily,
                fontSize: 15,
                fontWeight: 700,
                color: "rgba(255,255,255,0.4)",
              }}
            >
              {r}
            </div>
          ))}
        </div>

        {/* Grid rows */}
        {RANGE.map((row, ri) => (
          <div
            key={ri}
            style={{
              display: "flex",
              alignItems: "center",
              gap: GAP,
              marginTop: ri === 0 ? 4 : GAP,
            }}
          >
            <div
              style={{
                width: LABEL_W,
                textAlign: "center",
                fontFamily,
                fontSize: 15,
                fontWeight: 700,
                color: "rgba(255,255,255,0.4)",
              }}
            >
              {RANKS[ri]}
            </div>
            {row.map((val, ci) => {
              const wave = ri + ci;
              const startF = 10 + wave * 4;
              const p = interpolate(
                frame,
                [startF, startF + 10],
                [0, 1],
                { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
              );
              const isPlay = val === 1;
              const isPair = ri === ci;

              return (
                <div
                  key={ci}
                  style={{
                    width: CELL,
                    height: CELL,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: 4,
                    opacity: p,
                    transform: `scale(${interpolate(p, [0, 1], [0.6, 1])})`,
                    background: isPlay
                      ? isPair
                        ? `linear-gradient(135deg, ${GOLD}, ${GOLD}cc)`
                        : `linear-gradient(135deg, ${GOLD}88, ${GOLD}44)`
                      : "rgba(255,255,255,0.04)",
                    border: isPlay
                      ? `1px solid ${GOLD}aa`
                      : "1px solid rgba(255,255,255,0.06)",
                    boxShadow: isPlay
                      ? `0 0 10px ${GOLD}22`
                      : undefined,
                  }}
                >
                  <span
                    style={{
                      fontFamily,
                      fontSize: 13,
                      fontWeight: isPlay ? 700 : 400,
                      color: isPlay ? "#fff" : "rgba(255,255,255,0.15)",
                      letterSpacing: "-0.02em",
                    }}
                  >
                    {getHandName(ri, ci)}
                  </span>
                </div>
              );
            })}
          </div>
        ))}

        {/* Bracket SVG — staircase tracing gold zone boundary */}
        <svg
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: 730,
            height: 720,
            pointerEvents: "none",
          }}
          viewBox="0 0 730 720"
        >
          <path
            d={BRACKET_D}
            fill="none"
            stroke={GOLD}
            strokeWidth="2.5"
            strokeDasharray={BRACKET_LEN}
            strokeDashoffset={bracketOffset}
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ filter: `drop-shadow(0 0 8px ${GOLD}66)` }}
          />
        </svg>

        {/* "핸드레인지" label — top-right of bracket */}
        <div
          style={{
            position: "absolute",
            left: bx(12) + 14,
            top: by(0) - BM + 8,
            opacity: labelProg,
            transform: `translateY(${interpolate(labelProg, [0, 1], [10, 0])}px)`,
          }}
        >
          <div
            style={{
              fontFamily,
              fontSize: 22,
              fontWeight: 800,
              color: GOLD,
              whiteSpace: "nowrap",
              textShadow: `0 0 16px ${GOLD}44`,
            }}
          >
            핸드레인지
          </div>
        </div>

        {/* "폴드" label with arrow pointing into grid */}
        <div
          style={{
            position: "absolute",
            left: bx(12) + 14,
            top: by(6) + CELL / 2,
            opacity: labelProg,
            transform: `translateX(${interpolate(labelProg, [0, 1], [15, 0])}px)`,
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}
        >
          <svg width="40" height="16" viewBox="0 0 40 16">
            <line
              x1="10"
              y1="8"
              x2="40"
              y2="8"
              stroke="rgba(255,255,255,0.3)"
              strokeWidth="2"
            />
            <polygon
              points="0,8 10,3 10,13"
              fill="rgba(255,255,255,0.3)"
            />
          </svg>
          <div
            style={{
              fontFamily,
              fontSize: 20,
              fontWeight: 700,
              color: "rgba(255,255,255,0.4)",
              whiteSpace: "nowrap",
            }}
          >
            폴드
          </div>
        </div>
      </div>

      {/* Right side text — appears after grid settles */}
      <div
        style={{
          position: "absolute",
          right: "4%",
          top: "44%",
          transform: `translateY(-50%) translateX(${interpolate(textProg, [0, 1], [40, 0])}px)`,
          width: "34%",
          opacity: textProg,
        }}
      >
        <div
          style={{
            fontFamily,
            fontSize: 38,
            fontWeight: 600,
            color: "rgba(255,255,255,0.85)",
            lineHeight: 1.7,
          }}
        >
          지킨다고 무조건
          <br />
          이기는 건 아니지만,
        </div>
        <div style={{ height: 32 }} />
        <div
          style={{
            fontFamily,
            fontSize: 52,
            fontWeight: 900,
            color: "#ef4444",
            lineHeight: 1.5,
            textShadow: "0 0 30px rgba(239,68,68,0.4), 0 4px 12px rgba(0,0,0,0.5)",
          }}
        >
          지키지 않으면
          <br />
          불리한 판에 엮인다
        </div>
      </div>
    </AbsoluteFill>
  );
};
