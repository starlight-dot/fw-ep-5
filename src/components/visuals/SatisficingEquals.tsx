import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

const GOLD = "#e8b84a";
const LINE_COUNT = 5;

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

// Abstract line widths for checklist (varying lengths)
const LINE_WIDTHS = [180, 140, 200, 120, 160];

interface SatisficingEqualsProps {
  visualData: any;
  accentColor: string;
}

export const SatisficingEquals: React.FC<SatisficingEqualsProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Fast checklist: 12 frame stagger
  const checkProgs = Array.from({ length: LINE_COUNT }, (_, i) =>
    spring({ frame: frame - (10 + i * 12), fps, config: { damping: 12, stiffness: 80, mass: 0.8 } }),
  );
  const checkMarkProgs = Array.from({ length: LINE_COUNT }, (_, i) =>
    spring({ frame: frame - (18 + i * 12), fps, config: { damping: 8, stiffness: 120, mass: 0.6 } }),
  );

  // Equals
  const eqProg = spring({ frame: frame - 90, fps, config: { damping: 8, stiffness: 80, mass: 1 } });

  // Right matrix
  const matrixProg = interpolate(frame, [110, 140], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Bottom
  const bottomProg = interpolate(frame, [150, 190], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const bottomY = interpolate(frame, [150, 190], [20, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const underlineWidth = interpolate(frame, [190, 240], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Mini matrix cell
  const MC = 24;
  const MG = 1;
  const MATRIX_SIZE = 13 * MC + 12 * MG; // ~324px

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        gap: 36,
        padding: "0 40px",
      }}
    >
      {/* Main row */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 50,
        }}
      >
        {/* LEFT: Abstract checklist */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 16,
          }}
        >
          <div
            style={{
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: 14,
              padding: "24px 30px",
              display: "flex",
              flexDirection: "column",
              gap: 16,
              width: MATRIX_SIZE + 28,
              height: MATRIX_SIZE + 28,
              justifyContent: "center",
            }}
          >
            {Array.from({ length: LINE_COUNT }, (_, i) => {
              const itemOp = checkProgs[i];
              const checkOp = checkMarkProgs[i];
              return (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 14,
                    opacity: itemOp,
                  }}
                >
                  {/* Check circle */}
                  <div
                    style={{
                      width: 26,
                      height: 26,
                      borderRadius: "50%",
                      border: `2px solid ${GOLD}55`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                      background: checkOp > 0.5 ? `${GOLD}22` : "transparent",
                    }}
                  >
                    <svg
                      width="14"
                      height="10"
                      viewBox="0 0 14 10"
                      style={{ opacity: checkOp }}
                    >
                      <path
                        d="M1 5 L5 9 L13 1"
                        fill="none"
                        stroke={GOLD}
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                  {/* Abstract gray line */}
                  <div
                    style={{
                      width: LINE_WIDTHS[i],
                      height: 10,
                      borderRadius: 5,
                      background: "rgba(255,255,255,0.12)",
                    }}
                  />
                </div>
              );
            })}
          </div>

          <div
            style={{
              fontFamily,
              fontSize: 64,
              fontWeight: 900,
              color: "#fff",
              textShadow: "0 0 30px rgba(52,211,153,0.3)",
              textAlign: "center",
            }}
          >
            Satisficing
          </div>
          <div
            style={{
              fontFamily,
              fontSize: 28,
              fontWeight: 500,
              color: "rgba(255,255,255,0.45)",
            }}
          >
            충분히 괜찮은 기준선 설정
          </div>
        </div>

        {/* CENTER: = */}
        <div
          style={{
            opacity: eqProg,
            transform: `scale(${interpolate(eqProg, [0, 1], [0.7, 1])})`,
          }}
        >
          <div
            style={{
              fontFamily,
              fontSize: 96,
              fontWeight: 900,
              color: GOLD,
              textShadow: `0 0 40px ${GOLD}66, 0 0 80px ${GOLD}33`,
              lineHeight: 1,
            }}
          >
            =
          </div>
        </div>

        {/* RIGHT: Mini hand range matrix */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 16,
            opacity: matrixProg,
            transform: `translateX(${interpolate(matrixProg, [0, 1], [30, 0])}px)`,
          }}
        >
          <div
            style={{
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: 14,
              padding: 14,
            }}
          >
            {RANGE.map((row, ri) => (
              <div key={ri} style={{ display: "flex", gap: MG }}>
                {row.map((val, ci) => (
                  <div
                    key={ci}
                    style={{
                      width: MC,
                      height: MC,
                      borderRadius: 2,
                      background: val
                        ? ri === ci
                          ? GOLD
                          : `${GOLD}77`
                        : "rgba(255,255,255,0.03)",
                    }}
                  />
                ))}
              </div>
            ))}
          </div>

          <div
            style={{
              fontFamily,
              fontSize: 64,
              fontWeight: 900,
              color: "#fff",
              textShadow: `0 0 30px ${GOLD}33`,
              textAlign: "center",
            }}
          >
            핸드레인지
          </div>
          <div
            style={{
              fontFamily,
              fontSize: 28,
              fontWeight: 500,
              color: "rgba(255,255,255,0.45)",
            }}
          >
            포지션별 참여 기준
          </div>
        </div>
      </div>

      {/* Bottom text + underline */}
      <div
        style={{
          opacity: bottomProg,
          transform: `translateY(${bottomY}px)`,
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
            fontSize: 56,
            fontWeight: 700,
            color: GOLD,
            textAlign: "center",
            lineHeight: 1.6,
            textShadow: `0 0 20px ${GOLD}44`,
          }}
        >
          포지션별 기준선을 미리 정해두고,
          <br />
          그 안에 드는 패가 오면 참여한다
        </div>
        <div
          style={{
            width: `${underlineWidth}%`,
            maxWidth: 650,
            height: 4,
            background: `linear-gradient(90deg, ${GOLD}00, ${GOLD}, ${GOLD}00)`,
            borderRadius: 2,
            boxShadow: `0 0 16px ${GOLD}66`,
          }}
        />
      </div>
    </div>
  );
};
