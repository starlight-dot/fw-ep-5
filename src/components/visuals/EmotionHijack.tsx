import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

interface EmotionHijackProps {
  visualData?: any;
  accentColor: string;
}

export const EmotionHijack: React.FC<EmotionHijackProps> = ({
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Brain states
  const leftProgress = spring({
    frame: frame - 30,
    fps,
    config: { damping: 14, stiffness: 60, mass: 1 },
  });

  const impactProgress = spring({
    frame: frame - 60,
    fps,
    config: { damping: 10, stiffness: 80, mass: 0.8 },
  });

  const rightProgress = spring({
    frame: frame - 80,
    fps,
    config: { damping: 14, stiffness: 60, mass: 1 },
  });

  // Pulses
  const leftPulse = 1 + Math.sin(frame * 0.06) * 0.05;
  const rightPulse = 1 + Math.sin(frame * 0.15) * 0.08;

  // Impact: shake for first 3 seconds after appear, then gentle pulse
  const impactAppearedFrame = 60;
  const shakeWindow = 3 * fps;
  const impactLocalFrame = frame - impactAppearedFrame;
  const impactShake = (impactLocalFrame > 0 && impactLocalFrame < shakeWindow)
    ? Math.sin(impactLocalFrame * 0.8) * 15 * (1 - impactLocalFrame / shakeWindow)
    : 0;
  const impactPulse = 1 + Math.sin(frame * 0.05) * 0.05;

  // Bottom text — typewriter starting at 1:22 (frame 443 in scene)
  const BOTTOM_TEXT = "감정이 의사결정 권한을 가져가면 안된다";
  const bottomStartFrame = 443;
  const bottomVisibleChars = Math.min(
    Math.max(Math.floor((frame - bottomStartFrame) * 1.5), 0),
    BOTTOM_TEXT.length
  );
  const bottomTypingDone = bottomVisibleChars >= BOTTOM_TEXT.length;
  const bottomLineProgress = spring({
    frame: frame - (bottomStartFrame - 10),
    fps,
    config: { damping: 15, stiffness: 60, mass: 1 },
  });

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        padding: "30px 80px 80px",
        gap: 40,
      }}
    >
      {/* Brain + bottom grouped */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 60,
        }}
      >
      {/* Brain state visualization */}
      <div
        style={{
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          gap: 80,
        }}
      >
        {/* Left — rational brain */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 16,
            opacity: interpolate(leftProgress, [0, 1], [0, 1]),
            transform: `translateY(${interpolate(leftProgress, [0, 1], [30, 0])}px) scale(${interpolate(leftProgress, [0, 1], [0.7, 1]) * leftPulse})`,
          }}
        >
          <div
            style={{
              width: 240,
              height: 240,
              borderRadius: "50%",
              background: "rgba(52,211,153,0.15)",
              border: "3px solid #34d399",
              boxShadow: "0 0 60px rgba(52,211,153,0.3)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 100,
              lineHeight: 1,
            }}
          >
            🧠
          </div>
          <div
            style={{
              fontFamily,
              fontSize: 36,
              fontWeight: 700,
              color: "#34d399",
            }}
          >
            이성
          </div>
        </div>

        {/* Impact — gentle pulse, no shake */}
        <div
          style={{
            fontSize: 100,
            lineHeight: 1,
            opacity: interpolate(impactProgress, [0, 1], [0, 1]),
            transform: `translateX(${impactShake}px) scale(${interpolate(impactProgress, [0, 1], [0.3, 1]) * impactPulse})`,
          }}
        >
          💥
        </div>

        {/* Right — emotional brain */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 16,
            opacity: interpolate(rightProgress, [0, 1], [0, 1]),
            transform: `translateY(${interpolate(rightProgress, [0, 1], [30, 0])}px) scale(${interpolate(rightProgress, [0, 1], [0.7, 1]) * rightPulse})`,
          }}
        >
          <div
            style={{
              width: 240,
              height: 240,
              borderRadius: "50%",
              background: "rgba(239,68,68,0.15)",
              border: "3px solid #ef4444",
              boxShadow: "0 0 80px rgba(239,68,68,0.5)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 100,
              lineHeight: 1,
            }}
          >
            🔥
          </div>
          <div
            style={{
              fontFamily,
              fontSize: 36,
              fontWeight: 700,
              color: "#ef4444",
            }}
          >
            감정
          </div>
        </div>
      </div>

      {/* Divider line */}
      <div
        style={{
          width: interpolate(bottomLineProgress, [0, 1], [0, 500]),
          height: 2,
          background: `linear-gradient(90deg, transparent, #ef444466, transparent)`,
        }}
      />

      {/* Bottom — typewriter key message */}
      <div
        style={{
          fontFamily,
          fontSize: 50,
          fontWeight: 900,
          color: "#ef4444",
          textAlign: "center",
          textShadow: "0 0 40px rgba(239,68,68,0.8)",
          minHeight: 60,
        }}
      >
        {BOTTOM_TEXT.slice(0, bottomVisibleChars)}
        {!bottomTypingDone && bottomVisibleChars > 0 && (
          <span
            style={{
              opacity: Math.sin(frame * 0.3) > 0 ? 1 : 0,
              color: "#ef4444",
            }}
          >
            |
          </span>
        )}
      </div>
      </div>
    </div>
  );
};
