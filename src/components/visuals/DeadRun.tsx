import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

interface DeadRunProps {
  visualData: {
    titleAccent?: string;
    bottomText?: string;
    bottomTextStartFrame?: number;
    tiltFrame?: number;
  };
  accentColor: string;
}

export const DeadRun: React.FC<DeadRunProps> = ({ visualData, accentColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const totalDuration = Math.round(fps * 12);
  const tiltFrame = visualData.tiltFrame ?? Math.round(fps * 5);
  const bottomTextStart = visualData.bottomTextStartFrame ?? Math.round(fps * 14);
  const bottomText = visualData.bottomText ?? "무너지지 않는 것도 실력입니다.";

  // Timeline progress (0 to 1 over totalDuration)
  const timeProgress = interpolate(frame, [20, 20 + totalDuration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Timeline bar color: dark blue → dark red
  const tlR = Math.round(interpolate(timeProgress, [0, 0.5, 1], [40, 160, 220]));
  const tlG = Math.round(interpolate(timeProgress, [0, 0.5, 1], [60, 40, 30]));
  const tlB = Math.round(interpolate(timeProgress, [0, 0.5, 1], [120, 60, 40]));
  const tlColor = `rgb(${tlR},${tlG},${tlB})`;

  // Appear animations
  const labelAppear = spring({
    frame: frame - 5,
    fps,
    config: { damping: 15, stiffness: 80, mass: 1 },
  });

  // Normal player - breaks at tiltFrame
  const normalProgress = interpolate(
    frame,
    [20, 20 + tiltFrame],
    [0, tiltFrame / totalDuration],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const normalBreakRatio = tiltFrame / totalDuration;

  // Tilt animation
  const tiltTriggered = frame >= 20 + tiltFrame;
  const tiltSpring = spring({
    frame: frame - (20 + tiltFrame),
    fps,
    config: { damping: 6, stiffness: 150, mass: 1 },
  });
  const tiltScale = interpolate(tiltSpring, [0, 1], [3, 1]);
  const tiltOpacity = interpolate(tiltSpring, [0, 0.3, 1], [0, 1, 1]);

  // Normal player shake after tilt
  const normalShakeX = tiltTriggered ? Math.sin(frame * 1.5) * 4 : 0;
  const normalShakeY = tiltTriggered ? Math.cos(frame * 1.1) * 2 : 0;

  // Pro player - goes all the way
  const proProgress = timeProgress;

  // SOLID label
  const solidTriggered = timeProgress >= 0.95;
  const solidSpring = spring({
    frame: frame - (20 + totalDuration - 10),
    fps,
    config: { damping: 8, stiffness: 120, mass: 1 },
  });
  const solidScale = interpolate(solidSpring, [0, 1], [2, 1]);
  const solidOpacity = interpolate(solidSpring, [0, 0.3, 1], [0, 1, 1]);

  // Bottom text
  const btProgress = spring({
    frame: frame - bottomTextStart,
    fps,
    config: { damping: 15, stiffness: 80, mass: 1 },
  });
  const btOpacity = interpolate(btProgress, [0, 1], [0, 1]);
  const btY = interpolate(btProgress, [0, 1], [20, 0]);

  const BAR_WIDTH = 800;
  const BAR_HEIGHT = 36;
  const markers = [
    { label: "1H", pos: 0.33 },
    { label: "2H", pos: 0.66 },
    { label: "3H", pos: 1 },
  ];

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        padding: "20px 60px",
        gap: 30,
      }}
    >
      {/* DEAD RUN Timeline */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 12,
          opacity: labelAppear,
        }}
      >
        <div
          style={{
            fontFamily,
            fontSize: 24,
            fontWeight: 700,
            color: "#ef4444",
            letterSpacing: "0.2em",
            textShadow: "0 0 15px rgba(239,68,68,0.4)",
          }}
        >
          DEAD RUN
        </div>

        {/* Timeline bar */}
        <div style={{ position: "relative", width: BAR_WIDTH }}>
          <div
            style={{
              width: BAR_WIDTH,
              height: BAR_HEIGHT,
              backgroundColor: "rgba(255,255,255,0.06)",
              borderRadius: BAR_HEIGHT / 2,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${timeProgress * 100}%`,
                height: "100%",
                backgroundColor: tlColor,
                borderRadius: BAR_HEIGHT / 2,
                boxShadow: `0 0 15px ${tlColor}88`,
              }}
            />
          </div>

          {/* Hour markers */}
          {markers.map((m, i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                left: `${m.pos * 100}%`,
                top: BAR_HEIGHT + 8,
                transform: "translateX(-50%)",
                fontFamily,
                fontSize: 18,
                fontWeight: 600,
                color: timeProgress >= m.pos ? "rgba(255,255,255,0.7)" : "rgba(255,255,255,0.25)",
              }}
            >
              {m.label}
            </div>
          ))}
        </div>
      </div>

      {/* Two player comparison */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 36,
          width: BAR_WIDTH + 120,
          marginTop: 80,
        }}
      >
        {/* Normal player */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 20,
            transform: `translate(${normalShakeX}px, ${normalShakeY}px)`,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              width: 220,
              flexShrink: 0,
            }}
          >
            <span style={{ fontSize: 40 }}>🤯</span>
            <div
              style={{
                fontFamily,
                fontSize: 26,
                fontWeight: 700,
                color: "#f97316",
              }}
            >
              일반 플레이어
            </div>
          </div>

          <div style={{ position: "relative", flex: 1 }}>
            <div
              style={{
                width: "100%",
                height: 30,
                backgroundColor: "rgba(255,255,255,0.06)",
                borderRadius: 15,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${normalProgress * 100}%`,
                  height: "100%",
                  backgroundColor: "#f97316",
                  borderRadius: 10,
                  boxShadow: tiltTriggered ? "none" : "0 0 10px rgba(249,115,22,0.5)",
                  opacity: tiltTriggered ? 0.4 : 1,
                }}
              />
            </div>

            {/* Break point - jagged end */}
            {tiltTriggered && (
              <div
                style={{
                  position: "absolute",
                  left: `${normalBreakRatio * 100}%`,
                  top: -6,
                  transform: "translateX(-50%)",
                }}
              >
                <svg width="24" height="32" viewBox="0 0 24 32">
                  <path
                    d="M8 0 L16 8 L8 16 L16 24 L8 32"
                    stroke="#ef4444"
                    strokeWidth="3"
                    fill="none"
                    strokeLinecap="round"
                    opacity={tiltOpacity * 0.8}
                  />
                </svg>
              </div>
            )}

            {/* TILT label */}
            {tiltTriggered && (
              <div
                style={{
                  position: "absolute",
                  left: `${normalBreakRatio * 100}%`,
                  top: -44,
                  transform: `translateX(-50%) scale(${tiltScale})`,
                  opacity: tiltOpacity,
                  fontFamily,
                  fontSize: 32,
                  fontWeight: 900,
                  color: "#ef4444",
                  textShadow: "0 0 20px rgba(239,68,68,0.6), 0 2px 6px rgba(0,0,0,0.5)",
                  letterSpacing: "0.1em",
                }}
              >
                TILT
              </div>
            )}
          </div>
        </div>

        {/* Pro player */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 20,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              width: 220,
              flexShrink: 0,
            }}
          >
            <span style={{ fontSize: 40 }}>😎</span>
            <div
              style={{
                fontFamily,
                fontSize: 26,
                fontWeight: 700,
                color: "#22d3ee",
              }}
            >
              상위 플레이어
            </div>
          </div>

          <div style={{ position: "relative", flex: 1 }}>
            <div
              style={{
                width: "100%",
                height: 30,
                backgroundColor: "rgba(255,255,255,0.06)",
                borderRadius: 15,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${proProgress * 100}%`,
                  height: "100%",
                  backgroundColor: "#22d3ee",
                  borderRadius: 10,
                  boxShadow: "0 0 10px rgba(34,211,238,0.5)",
                }}
              />
            </div>

            {/* SOLID label */}
            {solidTriggered && (
              <div
                style={{
                  position: "absolute",
                  right: 0,
                  top: -44,
                  transform: `scale(${solidScale})`,
                  opacity: solidOpacity,
                  fontFamily,
                  fontSize: 32,
                  fontWeight: 900,
                  color: "#22d3ee",
                  textShadow: "0 0 20px rgba(34,211,238,0.6), 0 2px 6px rgba(0,0,0,0.5)",
                  letterSpacing: "0.1em",
                }}
              >
                SOLID
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom text */}
      <div
        style={{
          position: "absolute",
          bottom: 20,
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: btOpacity,
          transform: `translateY(${btY}px)`,
        }}
      >
        <div
          style={{
            fontFamily,
            fontSize: 44,
            fontWeight: 800,
            color: "#ffffff",
            textShadow: `0 0 30px ${accentColor}66, 0 2px 8px rgba(0,0,0,0.6)`,
          }}
        >
          {bottomText}
        </div>
      </div>
    </div>
  );
};
