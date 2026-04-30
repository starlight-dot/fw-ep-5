import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

const GOLD = "#e8b84a";
const RED = "#ef4444";

const BLINDS = ["100/200", "200/400", "300/600", "400/800", "500/1000"];
const AGES = [25, 28, 31, 34, 36];
const CHIPS = ["🪙", "🪙", "🪙", "🪙", "🪙", "🪙"];
const PEOPLE = ["🧑🏻", "🧑🏼", "🧑🏽", "🧑🏻", "🧑🏼", "🧑🏽"];

interface TimeIsNotFreeProps {
  visualData: any;
  accentColor: string;
}

export const TimeIsNotFree: React.FC<TimeIsNotFreeProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const STEP_INTERVAL = 50;
  const STEP_START = 30;

  const currentBlindIdx = Math.min(
    Math.floor(Math.max(0, frame - STEP_START) / STEP_INTERVAL),
    BLINDS.length - 1,
  );
  const currentAgeIdx = Math.min(
    Math.floor(Math.max(0, frame - STEP_START) / STEP_INTERVAL),
    AGES.length - 1,
  );

  const leftProg = spring({ frame: frame - 10, fps, config: { damping: 14, stiffness: 60, mass: 1 } });
  const rightProg = spring({ frame: frame - 20, fps, config: { damping: 14, stiffness: 60, mass: 1 } });
  const lineProg = spring({ frame: frame - 15, fps, config: { damping: 14, stiffness: 60, mass: 1 } });
  const bottomProg = spring({ frame: frame - 260, fps, config: { damping: 14, stiffness: 50, mass: 1 } });
  const underlineWidth = interpolate(frame, [270, 320], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const blindFlash = spring({
    frame: frame - (STEP_START + currentBlindIdx * STEP_INTERVAL),
    fps,
    config: { damping: 8, stiffness: 120, mass: 0.6 },
  });
  const ageFlash = spring({
    frame: frame - (STEP_START + currentAgeIdx * STEP_INTERVAL),
    fps,
    config: { damping: 8, stiffness: 120, mass: 0.6 },
  });

  const chipsGone = currentBlindIdx;
  const peopleGone = currentAgeIdx;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        gap: 20,
      }}
    >
      {/* Main row */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "center",
          gap: 0,
          width: "92%",
        }}
      >
        {/* LEFT: 포커 */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 28,
            opacity: leftProg,
            transform: `translateX(${interpolate(leftProg, [0, 1], [-30, 0])}px)`,
          }}
        >
          <div style={{ fontFamily, fontSize: 44, fontWeight: 800, color: "#fff" }}>
            🃏 포커 테이블
          </div>

          <div style={{ position: "relative" }}>
            <div
              style={{
                fontFamily,
                fontSize: 80,
                fontWeight: 900,
                color: "#fff",
                textShadow: `0 0 ${20 + blindFlash * 20}px rgba(255,255,255,${0.2 + blindFlash * 0.3})`,
                transform: `scale(${1 + blindFlash * 0.08})`,
                letterSpacing: "-0.02em",
              }}
            >
              {BLINDS[currentBlindIdx]}
            </div>
          </div>

          <div
            style={{
              fontFamily,
              fontSize: 36,
              fontWeight: 800,
              color: RED,
              textShadow: `0 0 16px ${RED}44`,
            }}
          >
            Blinds Up ↑
          </div>

          <div style={{ display: "flex", gap: 14, height: 60 }}>
            {CHIPS.map((chip, i) => {
              const gone = i < chipsGone;
              return (
                <div
                  key={i}
                  style={{
                    fontSize: 52,
                    opacity: gone ? 0.15 : 0.9,
                    transform: gone ? "scale(0.7)" : "scale(1)",
                    filter: gone ? "grayscale(1)" : "none",
                  }}
                >
                  {chip}
                </div>
              );
            })}
          </div>
        </div>

        {/* CENTER: divider */}
        <div
          style={{
            width: 5,
            height: interpolate(lineProg, [0, 1], [0, 420]),
            background: `linear-gradient(180deg, ${GOLD}00, ${GOLD}, ${GOLD}00)`,
            boxShadow: `0 0 14px ${GOLD}66`,
            borderRadius: 3,
            marginTop: 20,
            flexShrink: 0,
          }}
        />

        {/* RIGHT: 연애 */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 28,
            opacity: rightProg,
            transform: `translateX(${interpolate(rightProg, [0, 1], [30, 0])}px)`,
          }}
        >
          <div style={{ fontFamily, fontSize: 44, fontWeight: 800, color: "#fff" }}>
            💔 연애 시장
          </div>

          <div style={{ position: "relative" }}>
            <div
              style={{
                fontFamily,
                fontSize: 100,
                fontWeight: 900,
                color: "#fff",
                textShadow: `0 0 ${20 + ageFlash * 20}px rgba(255,255,255,${0.2 + ageFlash * 0.3})`,
                transform: `scale(${1 + ageFlash * 0.08})`,
              }}
            >
              {AGES[currentAgeIdx]}세
            </div>
          </div>

          <div
            style={{
              fontFamily,
              fontSize: 36,
              fontWeight: 800,
              color: RED,
              textShadow: `0 0 16px ${RED}44`,
            }}
          >
            선택지 감소 ↓
          </div>

          <div style={{ display: "flex", gap: 14, height: 60 }}>
            {PEOPLE.map((person, i) => {
              const gone = i < peopleGone;
              return (
                <div
                  key={i}
                  style={{
                    fontSize: 52,
                    opacity: gone ? 0.12 : 1,
                    transform: gone ? "scale(0.6)" : "scale(1)",
                    filter: gone ? "grayscale(1) brightness(0.4)" : "drop-shadow(0 0 6px rgba(255,255,255,0.3))",
                  }}
                >
                  {person}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom message */}
      <div
        style={{
          opacity: bottomProg,
          transform: `translateY(${interpolate(bottomProg, [0, 1], [15, 0])}px)`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 10,
          marginTop: 40,
        }}
      >
        <div
          style={{
            fontFamily,
            fontSize: 46,
            fontWeight: 800,
            color: GOLD,
            textAlign: "center",
            textShadow: `0 0 24px ${GOLD}44, 0 0 48px ${GOLD}22`,
          }}
        >
          기다린다고 더 좋은 패가 오지 않는다.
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
    </div>
  );
};
