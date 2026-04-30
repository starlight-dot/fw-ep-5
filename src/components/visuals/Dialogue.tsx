import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

interface DialogueProps {
  visualData: {
    messages: Array<{
      speaker: string;
      color: string;
      text: string;
    }>;
    messageInterval?: number;
    messageDelaysSec?: number[];
    bottomText?: string;
    bottomTextStartFrame?: number;
    reversal?: boolean;
    stamp?: string;
    stampLabel?: string;
    stampColor?: string;
    stampFrame?: number;
    highlightText?: string;
    highlightSub?: string;
    highlightColor?: string;
    highlightStartSec?: number;
  };
  accentColor: string;
}

export const Dialogue: React.FC<DialogueProps> = ({ visualData, accentColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const messages = visualData.messages;
  const interval = visualData.messageInterval ?? 90;
  const bottomText = visualData.bottomText;
  const bottomTextStart = visualData.bottomTextStartFrame ?? 999;

  // Bottom text animation
  const btProgress = spring({
    frame: frame - bottomTextStart,
    fps,
    config: { damping: 15, stiffness: 80, mass: 1 },
  });
  const btOpacity = interpolate(btProgress, [0, 1], [0, 1]);
  const btY = interpolate(btProgress, [0, 1], [20, 0]);

  // Highlight section
  const hlStartFrame = Math.round((visualData.highlightStartSec ?? 999) * fps);
  const hlProgress = spring({
    frame: frame - hlStartFrame,
    fps,
    config: { damping: 12, stiffness: 60, mass: 1 },
  });
  const hlColor = visualData.highlightColor || "#f59e0b";

  // Chat shrink when highlight appears: starts large & centered, shrinks up
  const chatShrink = spring({
    frame: frame - (hlStartFrame - 5),
    fps,
    config: { damping: 14, stiffness: 50, mass: 1 },
  });
  const chatScale = visualData.highlightText
    ? interpolate(chatShrink, [0, 1], [1.15, 1])
    : 1;
  const chatTranslateY = visualData.highlightText
    ? interpolate(chatShrink, [0, 1], [80, 0])
    : 0;

  // Stamp animation
  const stampStart = visualData.stampFrame ?? 999;
  const stampProgress = spring({
    frame: frame - stampStart,
    fps,
    config: { damping: 8, stiffness: 200, mass: 1.2 },
  });
  const stampScale = interpolate(stampProgress, [0, 1], [4, 1]);
  const stampOpacity = interpolate(stampProgress, [0, 0.3, 1], [0, 1, 1]);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "flex-start",
        width: "100%",
        height: "100%",
        padding: "30px 80px 20px",
        gap: 12,
        position: "relative",
      }}
    >
      {/* Chat messages */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 16,
          width: "100%",
          maxWidth: 1200,
          flex: visualData.highlightText ? "0 1 auto" : "1 1 auto",
          overflow: "hidden",
          transform: `scale(${chatScale}) translateY(${chatTranslateY}px)`,
          transformOrigin: "top center",
        }}
      >
        {messages.map((msg, i) => {
          const delay = visualData.messageDelaysSec
            ? Math.round(visualData.messageDelaysSec[i] * fps)
            : 15 + i * interval;
          const msgProgress = spring({
            frame: frame - delay,
            fps,
            config: { damping: 15, stiffness: 80, mass: 1 },
          });
          const msgOpacity = interpolate(msgProgress, [0, 1], [0, 1]);
          const msgX = msg.speaker === "남"
            ? interpolate(msgProgress, [0, 1], [-40, 0])
            : interpolate(msgProgress, [0, 1], [40, 0]);

          const fadeOut = 1;

          const isLeft = msg.speaker === "남";

          return (
            <div
              key={i}
              style={{
                display: "flex",
                justifyContent: isLeft ? "flex-start" : "flex-end",
                alignItems: "flex-end",
                gap: 14,
                opacity: msgOpacity * fadeOut,
                transform: `translateX(${msgX}px) scale(${interpolate(fadeOut, [0.3, 1], [0.95, 1])})`,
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

      {/* Stamp overlay */}
      {visualData.stamp && stampOpacity > 0 && (
        <div
          style={{
            position: "absolute",
            top: "40%",
            right: "15%",
            transform: `scale(${stampScale}) rotate(${visualData.stamp === "✓" ? 12 : -12}deg)`,
            opacity: stampOpacity,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8,
            zIndex: 10,
          }}
        >
          <div
            style={{
              fontSize: 120,
              fontWeight: 900,
              color: visualData.stampColor || accentColor,
              textShadow: `0 0 30px ${visualData.stampColor || accentColor}66, 0 4px 8px rgba(0,0,0,0.5)`,
              fontFamily,
            }}
          >
            {visualData.stamp}
          </div>
          {visualData.stampLabel && (
            <div
              style={{
                fontFamily,
                fontSize: 28,
                fontWeight: 800,
                color: visualData.stampColor || accentColor,
                textShadow: `0 0 20px ${visualData.stampColor || accentColor}44`,
                whiteSpace: "nowrap",
              }}
            >
              {visualData.stampLabel}
            </div>
          )}
        </div>
      )}

      {/* Highlight section */}
      {visualData.highlightText && hlProgress > 0 && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 12,
            marginTop: 50,
            flexShrink: 0,
            opacity: interpolate(hlProgress, [0, 1], [0, 1]),
            transform: `translateY(${interpolate(hlProgress, [0, 1], [25, 0])}px)`,
          }}
        >
          {/* Divider */}
          <div
            style={{
              width: interpolate(hlProgress, [0, 1], [0, 600]),
              height: 2,
              background: `linear-gradient(90deg, transparent, ${hlColor}66, transparent)`,
              marginBottom: 8,
            }}
          />
          {/* Quote text */}
          <div style={{ position: "relative", display: "inline-block", padding: "0 50px" }}>
            <span
              style={{
                fontFamily,
                fontSize: 130,
                fontWeight: 800,
                color: hlColor,
                position: "absolute",
                top: -65,
                left: -5,
                lineHeight: 1,
                opacity: 0.4,
              }}
            >
              {"\u201C"}
            </span>
            <span
              style={{
                fontFamily,
                fontSize: 130,
                fontWeight: 800,
                color: hlColor,
                position: "absolute",
                bottom: -80,
                right: -5,
                lineHeight: 1,
                opacity: 0.4,
              }}
            >
              {"\u201D"}
            </span>
            <div
              style={{
                fontFamily,
                fontSize: 48,
                fontWeight: 800,
                color: "#ffffff",
                textAlign: "center",
                textShadow: `0 0 30px ${hlColor}44`,
              }}
            >
              {visualData.highlightText}
            </div>
          </div>
          {/* Sub text */}
          {visualData.highlightSub && (
            <div
              style={{
                fontFamily,
                fontSize: 26,
                fontWeight: 500,
                color: "rgba(255,255,255,0.5)",
                textAlign: "center",
                lineHeight: 1.5,
              }}
            >
              {visualData.highlightSub.split("\n").map((l, i) => (
                <div key={i}>{l}</div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Bottom text */}
      {bottomText && bottomText.length > 0 && (
        <div
          style={{
            fontFamily,
            fontSize: 40,
            fontWeight: 700,
            color: "rgba(255,255,255,0.9)",
            textAlign: "center",
            marginTop: 30,
            opacity: btOpacity,
            transform: `translateY(${btY}px)`,
            textShadow: `0 0 30px ${accentColor}66`,
          }}
        >
          {bottomText}
        </div>
      )}
    </div>
  );
};
