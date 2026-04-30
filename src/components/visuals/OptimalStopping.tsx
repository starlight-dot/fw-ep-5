import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

const GOLD = "#e8b84a";
const TOTAL = 20;
const SPLIT = 7;
const CHOSEN = 12;

const SKIN_TONES = ["👩🏻", "👩🏼", "👩🏽", "👩🏾", "👩🏿"];
const EMOJIS = Array.from({ length: TOTAL }, (_, i) => SKIN_TONES[(i * 7 + 3) % 5]);

interface OptimalStoppingProps {
  visualData: any;
  accentColor: string;
}

export const OptimalStopping: React.FC<OptimalStoppingProps> = ({ accentColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const TITLE_TEXT = "Optimal Stopping(최적 멈춤 이론)";
  const SHRINK_START = 90;
  const SHRINK_END = 130;
  const CONTENT_START = 140;

  // Title center → shrink up
  const titleIn = spring({ frame: frame - 5, fps, config: { damping: 12, stiffness: 60, mass: 1 } });
  const shrinkProg = interpolate(frame, [SHRINK_START, SHRINK_END], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const titleFontSize = interpolate(shrinkProg, [0, 1], [82, 50]);
  const titleY = interpolate(shrinkProg, [0, 1], [380, 30]);
  const titleOpacity = interpolate(shrinkProg, [0, 1], [1, 0.7]);

  // Content fade in
  const contentOpacity = interpolate(frame, [SHRINK_END, CONTENT_START], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const O = CONTENT_START; // offset for all content timings

  const emojiProgs = EMOJIS.map((_, i) =>
    spring({ frame: frame - (O + i * 8), fps, config: { damping: 12, stiffness: 80, mass: 0.8 } }),
  );

  const lineProg = spring({ frame: frame - (O + SPLIT * 8 + 10), fps, config: { damping: 14, stiffness: 60, mass: 1 } });
  const exploreLabelProg = spring({ frame: frame - (O + SPLIT * 8 + 30), fps, config: { damping: 14, stiffness: 60, mass: 1 } });
  const chooseLabelProg = spring({ frame: frame - (O + SPLIT * 8 + 45), fps, config: { damping: 14, stiffness: 60, mass: 1 } });

  const chosenProg = spring({ frame: frame - (O + CHOSEN * 8 + 20), fps, config: { damping: 8, stiffness: 80, mass: 1 } });
  const chosenGlow = Math.sin(frame * 0.08) * 0.3 + 0.7;

  const bottom1 = spring({ frame: frame - (O + 180), fps, config: { damping: 14, stiffness: 50, mass: 1 } });
  const bottom2 = spring({ frame: frame - (O + 220), fps, config: { damping: 14, stiffness: 50, mass: 1 } });
  const bottom3 = spring({ frame: frame - 280, fps, config: { damping: 14, stiffness: 50, mass: 1 } });

  const CELL_W = 76;
  const GAP = 6;
  const ROW_W = TOTAL * CELL_W + (TOTAL - 1) * GAP;
  const SPLIT_X = SPLIT * (CELL_W + GAP) - GAP / 2;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        position: "relative",
      }}
    >
      {/* Title — center large → shrink to top */}
      <div
        style={{
          position: "absolute",
          top: titleY,
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: titleIn * titleOpacity,
          pointerEvents: "none",
          zIndex: 2,
        }}
      >
        <div
          style={{
            fontFamily,
            fontSize: titleFontSize,
            fontWeight: 900,
            color: accentColor,
            textShadow: `0 0 40px ${accentColor}44`,
          }}
        >
          {TITLE_TEXT}
        </div>
      </div>

      {/* Content — appears after title shrinks, below title area */}
      <div
        style={{
          position: "absolute",
          top: 100,
          left: 0,
          right: 0,
          bottom: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 10,
          opacity: contentOpacity,
        }}
      >
      {/* Zone labels */}
      <div style={{ width: ROW_W, position: "relative", height: 60, marginBottom: 6 }}>
        <div
          style={{
            position: "absolute",
            left: 0,
            width: SPLIT_X,
            textAlign: "center",
            opacity: exploreLabelProg,
            transform: `translateY(${interpolate(exploreLabelProg, [0, 1], [10, 0])}px)`,
          }}
        >
          <div style={{ fontFamily, fontSize: 34, fontWeight: 700, color: "rgba(255,255,255,0.5)" }}>
            탐색 구간 <span style={{ color: accentColor, fontWeight: 900, fontSize: 38 }}>37%</span>
          </div>
        </div>
        <div
          style={{
            position: "absolute",
            left: SPLIT_X + GAP,
            right: 0,
            textAlign: "center",
            opacity: chooseLabelProg,
            transform: `translateY(${interpolate(chooseLabelProg, [0, 1], [10, 0])}px)`,
          }}
        >
          <div style={{ fontFamily, fontSize: 34, fontWeight: 700, color: GOLD }}>
            선택
          </div>
        </div>
      </div>

      {/* Emoji row + divider */}
      <div style={{ position: "relative", width: ROW_W, height: 90 }}>
        <div style={{ display: "flex", gap: GAP }}>
          {EMOJIS.map((emoji, i) => {
            const p = emojiProgs[i];
            const isExplore = i < SPLIT;
            const isChosen = i === CHOSEN;

            return (
              <div
                key={i}
                style={{
                  width: CELL_W,
                  height: 86,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 60,
                  opacity: p,
                  transform: `scale(${interpolate(p, [0, 1], [0.3, 1])})`,
                  filter: isExplore ? "grayscale(1) opacity(0.5)" : "none",
                  position: "relative",
                }}
              >
                {emoji}
                {isChosen && (
                  <div
                    style={{
                      position: "absolute",
                      top: -10,
                      left: -8,
                      width: CELL_W + 16,
                      height: 106,
                      borderRadius: 53,
                      border: `4px solid ${GOLD}`,
                      boxShadow: `0 0 ${20 + chosenGlow * 20}px ${GOLD},
                                  0 0 ${36 + chosenGlow * 24}px ${GOLD}88,
                                  0 0 ${50 + chosenGlow * 20}px ${GOLD}44`,
                      opacity: chosenProg,
                      transform: `scale(${interpolate(chosenProg, [0, 1], [0.5, 1])})`,
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Vertical divider */}
        <div
          style={{
            position: "absolute",
            left: SPLIT_X,
            top: -70,
            width: 5,
            height: interpolate(lineProg, [0, 1], [0, 230]),
            background: `linear-gradient(180deg, ${accentColor}00, ${accentColor}, ${accentColor}00)`,
            boxShadow: `0 0 16px ${accentColor}88, 0 0 30px ${accentColor}44`,
            borderRadius: 3,
          }}
        />
      </div>

      {/* Bottom texts */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16, marginTop: 170 }}>
        <div
          style={{
            fontFamily,
            fontSize: 38,
            fontWeight: 600,
            color: "rgba(255,255,255,0.85)",
            opacity: bottom1,
            transform: `translateY(${interpolate(bottom1, [0, 1], [12, 0])}px)`,
          }}
        >
          처음 <span style={{ color: accentColor, fontWeight: 900 }}>37%</span>는 탐색만 하고
        </div>
        <div
          style={{
            fontFamily,
            fontSize: 42,
            fontWeight: 800,
            color: GOLD,
            opacity: bottom2,
            transform: `translateY(${interpolate(bottom2, [0, 1], [12, 0])}px)`,
            textShadow: `0 0 24px ${GOLD}66, 0 0 48px ${GOLD}33`,
          }}
        >
          그 이후, 기준을 넘는 사람이 나오면 바로 선택
        </div>
      </div>
      </div>
    </div>
  );
};
