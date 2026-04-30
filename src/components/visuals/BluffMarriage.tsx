import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

interface BluffMarriageProps {
  visualData: {
    messages: Array<{
      speaker: string;
      color: string;
      text: string;
    }>;
    messageInterval?: number;
    messageDelaysSec?: number[];
    realEquity: number;
    bluffPower: number;
    condition: string;
    bluffCard: string;
    result: string;
    revealStartSec?: number;
  };
  accentColor: string;
}

export const BluffMarriage: React.FC<BluffMarriageProps> = ({
  visualData,
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const messages = visualData.messages;
  const MSG_DELAY = Math.round(3 * fps); // 3초 간격

  // 마지막 메시지 등장 시 위로 올림 → 3초 유지 → 1초 fade out
  const lastMsgFrame = visualData.messageDelaysSec
    ? Math.round(visualData.messageDelaysSec[messages.length - 1] * fps)
    : 10 + (messages.length - 1) * MSG_DELAY;
  const fadeOutStart = lastMsgFrame + Math.round(3 * fps);
  const revealStart = fadeOutStart + Math.round(1 * fps);

  // 마지막 메시지 등장 시 전체를 위로 올림 (잘림 방지)
  const liftUp = spring({
    frame: frame - lastMsgFrame,
    fps,
    config: { damping: 20, stiffness: 40, mass: 1.5 },
  });
  const liftY = interpolate(liftUp, [0, 1], [0, -120]);

  // 3초 유지 후 fade out + 추가 올라감
  const chatFadeOut = interpolate(
    frame,
    [fadeOutStart, revealStart],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const fadeScrollUp = interpolate(
    frame,
    [fadeOutStart, revealStart],
    [0, -150],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const chatScrollUp = liftY + fadeScrollUp;

  // Reveal section
  const revealProgress = spring({
    frame: frame - revealStart,
    fps,
    config: { damping: 14, stiffness: 50, mass: 1 },
  });

  const dividerProgress = spring({
    frame: frame - revealStart - 5,
    fps,
    config: { damping: 15, stiffness: 60, mass: 1 },
  });

  const leftCardProgress = spring({
    frame: frame - revealStart - 15,
    fps,
    config: { damping: 12, stiffness: 60, mass: 1.2 },
  });

  const butProgress = spring({
    frame: frame - revealStart - 25,
    fps,
    config: { damping: 12, stiffness: 80, mass: 0.8 },
  });

  const rightCardProgress = spring({
    frame: frame - revealStart - 35,
    fps,
    config: { damping: 12, stiffness: 60, mass: 1.2 },
  });

  const bottomLabelProgress = spring({
    frame: frame - revealStart - 55,
    fps,
    config: { damping: 12, stiffness: 80, mass: 1 },
  });

  const gaugeFill = interpolate(rightCardProgress, [0, 1], [0, visualData.bluffPower]);

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
      }}
    >
      {/* Chat messages */}
      {chatFadeOut > 0 && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "flex-start",
            padding: "30px 80px 20px",
            gap: 16,
            opacity: chatFadeOut,
            transform: `translateY(${chatScrollUp}px)`,
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 16,
              width: "100%",
              maxWidth: 1200,
            }}
          >
            {messages.map((msg, i) => {
              const appearFrame = visualData.messageDelaysSec
                ? Math.round(visualData.messageDelaysSec[i] * fps)
                : 15 + i * MSG_DELAY;

              const msgProgress = spring({
                frame: frame - appearFrame,
                fps,
                config: { damping: 15, stiffness: 80, mass: 1 },
              });
              const msgOpacity = interpolate(msgProgress, [0, 1], [0, 1]);
              const msgX = msg.speaker === "남"
                ? interpolate(msgProgress, [0, 1], [-40, 0])
                : interpolate(msgProgress, [0, 1], [40, 0]);

              if (msgOpacity <= 0) return null;

              const isLeft = msg.speaker === "남";

              return (
                <div
                  key={i}
                  style={{
                    opacity: msgOpacity,
                    transform: `translateX(${msgX}px)`,
                    display: "flex",
                    justifyContent: isLeft ? "flex-start" : "flex-end",
                    alignItems: "flex-end",
                    gap: 14,
                  }}
                >
                  {isLeft && (
                    <div
                      style={{
                        width: 56,
                        height: 56,
                        borderRadius: "50%",
                        background: `linear-gradient(135deg, ${msg.color}88, ${msg.color}44)`,
                        border: `2px solid ${msg.color}66`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontFamily,
                        fontSize: 24,
                        fontWeight: 800,
                        color: "#fff",
                        flexShrink: 0,
                      }}
                    >
                      {msg.speaker}
                    </div>
                  )}

                  <div
                    style={{
                      maxWidth: "85%",
                      padding: "18px 28px",
                      borderRadius: isLeft ? "4px 20px 20px 20px" : "20px 4px 20px 20px",
                      backgroundColor: `${msg.color}18`,
                      border: `1.5px solid ${msg.color}40`,
                      boxShadow: `0 4px 20px ${msg.color}11`,
                    }}
                  >
                    {msg.text.split("\n").map((line, li) => (
                      <div
                        key={li}
                        style={{
                          fontFamily,
                          fontSize: 27,
                          fontWeight: 500,
                          color: "rgba(255,255,255,0.9)",
                          lineHeight: 1.5,
                        }}
                      >
                        {line}
                      </div>
                    ))}
                  </div>

                  {!isLeft && (
                    <div
                      style={{
                        width: 56,
                        height: 56,
                        borderRadius: "50%",
                        background: `linear-gradient(135deg, ${msg.color}88, ${msg.color}44)`,
                        border: `2px solid ${msg.color}66`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontFamily,
                        fontSize: 24,
                        fontWeight: 800,
                        color: "#fff",
                        flexShrink: 0,
                      }}
                    >
                      {msg.speaker}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Reveal section - centered */}
      {revealProgress > 0 && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "flex-start",
            padding: "30px 60px 0",
            gap: 28,
            opacity: interpolate(revealProgress, [0, 1], [0, 1]),
            transform: `translateY(${interpolate(revealProgress, [0, 1], [60, 0])}px)`,
          }}
        >
          {/* Divider */}
          <div
            style={{
              width: interpolate(dividerProgress, [0, 1], [0, 800]),
              height: 2,
              background: `linear-gradient(90deg, transparent, ${accentColor}88, transparent)`,
            }}
          />

          {/* Cards row */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 60,
            }}
          >
            {/* Left card */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 12,
                opacity: interpolate(leftCardProgress, [0, 1], [0, 1]),
                transform: `scale(${interpolate(leftCardProgress, [0, 1], [0.7, 1])})`,
              }}
            >
              <div
                style={{
                  width: 200,
                  height: 200,
                  borderRadius: 16,
                  border: "2px solid rgba(239,68,68,0.4)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "linear-gradient(135deg, rgba(239,68,68,0.15), rgba(239,68,68,0.05))",
                  boxShadow: "0 4px 20px rgba(239,68,68,0.15)",
                }}
              >
                <div
                  style={{
                    fontFamily,
                    fontSize: 64,
                    fontWeight: 900,
                    color: "#ef4444",
                    textShadow: "0 0 20px rgba(239,68,68,0.5)",
                  }}
                >
                  {visualData.realEquity}%
                </div>
              </div>
              <div
                style={{
                  fontFamily,
                  fontSize: 24,
                  fontWeight: 700,
                  color: "rgba(255,255,255,0.5)",
                }}
              >
                실제 에퀴티
              </div>
            </div>

            {/* BUT */}
            <div
              style={{
                fontFamily,
                fontSize: 48,
                fontWeight: 900,
                color: "rgba(255,255,255,0.35)",
                opacity: interpolate(butProgress, [0, 1], [0, 1]),
                transform: `scale(${interpolate(butProgress, [0, 1], [0.5, 1])})`,
              }}
            >
              BUT
            </div>

            {/* Right card */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 12,
                opacity: interpolate(rightCardProgress, [0, 1], [0, 1]),
                transform: `scale(${interpolate(rightCardProgress, [0, 1], [0.7, 1])})`,
              }}
            >
              <div
                style={{
                  width: 200,
                  height: 200,
                  borderRadius: 16,
                  border: `2px solid ${accentColor}60`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  position: "relative",
                  overflow: "hidden",
                  background: `linear-gradient(135deg, ${accentColor}15, ${accentColor}05)`,
                  boxShadow: `0 4px 20px ${accentColor}22`,
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    bottom: 0,
                    left: 0,
                    right: 0,
                    height: `${gaugeFill}%`,
                    background: `linear-gradient(180deg, ${accentColor}cc, ${accentColor}44)`,
                  }}
                />
                <div
                  style={{
                    position: "relative",
                    zIndex: 1,
                    fontFamily,
                    fontSize: 64,
                    fontWeight: 900,
                    color: "#fff",
                    textShadow: `0 0 20px ${accentColor}88`,
                  }}
                >
                  {Math.round(gaugeFill)}%
                </div>
              </div>
              <div
                style={{
                  fontFamily,
                  fontSize: 24,
                  fontWeight: 700,
                  color: accentColor,
                }}
              >
                블러프 파워
              </div>
            </div>
          </div>

          {/* Bottom label */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 32,
              marginTop: 40,
              opacity: interpolate(bottomLabelProgress, [0, 1], [0, 1]),
              transform: `translateY(${interpolate(bottomLabelProgress, [0, 1], [15, 0])}px)`,
            }}
          >
            <div
              style={{
                fontFamily,
                fontSize: 40,
                fontWeight: 700,
                color: accentColor,
                padding: "20px 44px",
                borderRadius: 18,
                background: `${accentColor}15`,
                border: `2px solid ${accentColor}40`,
              }}
            >
              💔 {visualData.bluffCard}
            </div>
            <svg width="50" height="30" viewBox="0 0 50 30">
              <path
                d="M2 15h38M34 5l10 10-10 10"
                stroke={accentColor}
                strokeWidth="3"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <div
              style={{
                fontFamily,
                fontSize: 40,
                fontWeight: 700,
                color: "#ef4444",
                padding: "20px 44px",
                borderRadius: 18,
                background: "rgba(239,68,68,0.1)",
                border: "2px solid rgba(239,68,68,0.4)",
              }}
            >
              💥 {visualData.result}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
