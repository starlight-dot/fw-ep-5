import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

interface PokerPushProps {
  visualData: {
    stackStages?: number[];
    stackTimings?: number[];
    blindTimings?: number[];
    shakeStart?: number;
    warningStart?: number;
    bottomTextStart?: number;
    bottomText?: string;
  };
  accentColor: string;
}

export const PokerPush: React.FC<PokerPushProps> = ({ visualData, accentColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const stacks = visualData.stackStages ?? [12, 8, 5];
  const stackTimings = visualData.stackTimings ?? [0, Math.round(fps * 4), Math.round(fps * 8)];
  const blindTimings = visualData.blindTimings ?? [Math.round(fps * 4), Math.round(fps * 8)];
  const shakeStart = visualData.shakeStart ?? Math.round(fps * 6);
  const warningStart = visualData.warningStart ?? Math.round(fps * 10);
  const bottomTextStart = visualData.bottomTextStart ?? Math.round(fps * 14);
  const bottomText = visualData.bottomText ?? "그 망설임이 지금 당신의 상금을 갉아먹고 있습니다.";

  // Stack bar animation - build keyframes from stages
  const stackFrames: number[] = [];
  const stackValues: number[] = [];
  for (let i = 0; i < stacks.length; i++) {
    stackFrames.push(stackTimings[i]);
    stackValues.push(stacks[i]);
  }
  const currentStack = interpolate(frame, stackFrames, stackValues, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const maxStack = stacks[0];
  const stackRatio = currentStack / maxStack;

  // Stack bar color: green → yellow → red
  const r = Math.round(interpolate(stackRatio, [0.3, 0.7, 1], [239, 234, 34], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const g = Math.round(interpolate(stackRatio, [0.3, 0.7, 1], [68, 179, 197], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const b = Math.round(interpolate(stackRatio, [0.3, 0.7, 1], [68, 8, 94], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const stackColor = `rgb(${r},${g},${b})`;

  // Stack appear
  const stackAppear = spring({
    frame: frame - 5,
    fps,
    config: { damping: 15, stiffness: 80, mass: 1 },
  });

  // Blind level counter (starts at 5, goes up to 15)
  let blindLevel = 5;
  for (let i = 0; i < blindTimings.length; i++) {
    if (frame >= blindTimings[i]) {
      blindLevel = 6 + i;
    }
  }

  const blindAppear = spring({
    frame: frame - 8,
    fps,
    config: { damping: 15, stiffness: 80, mass: 1 },
  });

  // Blind pulse when increasing
  let blindPulse = 1;
  for (const bt of blindTimings) {
    const p = spring({
      frame: frame - bt,
      fps,
      config: { damping: 6, stiffness: 150, mass: 0.8 },
    });
    if (frame >= bt && frame < bt + Math.round(fps * 1.5)) {
      blindPulse = interpolate(p, [0, 1], [1.3, 1]);
    }
  }

  // Center button
  const btnAppear = spring({
    frame: frame - 15,
    fps,
    config: { damping: 10, stiffness: 100, mass: 1.2 },
  });
  const btnScale = interpolate(btnAppear, [0, 1], [0.3, 1]);
  const btnOpacity = interpolate(btnAppear, [0, 1], [0, 1]);

  // Button blink
  const blink = frame < shakeStart
    ? interpolate(Math.sin(frame * 0.15), [-1, 1], [0.6, 1])
    : 1;

  // Button shake
  const isShaking = frame >= shakeStart && frame < warningStart;
  const shakeX = isShaking ? Math.sin(frame * 1.2) * 6 : 0;
  const shakeY = isShaking ? Math.cos(frame * 0.9) * 3 : 0;
  const shakeRotate = isShaking ? Math.sin(frame * 1.5) * 2 : 0;

  // Warning effect
  const warnProgress = spring({
    frame: frame - warningStart,
    fps,
    config: { damping: 8, stiffness: 120, mass: 1 },
  });
  const warnOpacity = interpolate(warnProgress, [0, 1], [0, 1]);
  const warnPulse = frame >= warningStart
    ? 1 + Math.sin((frame - warningStart) * 0.2) * 0.08
    : 1;

  // Bottom text
  const btProgress = spring({
    frame: frame - bottomTextStart,
    fps,
    config: { damping: 15, stiffness: 80, mass: 1 },
  });
  const btOpacity = interpolate(btProgress, [0, 1], [0, 1]);
  const btY = interpolate(btProgress, [0, 1], [20, 0]);

  // Button text changes
  let btnText = "PUSH?";
  let btnTextColor = "#ffffff";
  if (frame >= warningStart) {
    btnText = "PUSH!";
    btnTextColor = "#ef4444";
  }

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
      }}
    >
      {/* Top bar area */}
      <div
        style={{
          position: "absolute",
          top: 120,
          left: 280,
          right: 280,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
        }}
      >
        {/* Stack bar - top left */}
        <div
          style={{
            opacity: stackAppear,
            display: "flex",
            flexDirection: "column",
            gap: 8,
            width: "45%",
          }}
        >
          <div
            style={{
              fontFamily,
              fontSize: 28,
              fontWeight: 600,
              color: "rgba(255,255,255,0.6)",
              letterSpacing: "0.1em",
            }}
          >
            PLAYER STACK
          </div>
          <div
            style={{
              width: "100%",
              height: 40,
              backgroundColor: "rgba(255,255,255,0.08)",
              borderRadius: 20,
              overflow: "hidden",
              position: "relative",
            }}
          >
            <div
              style={{
                width: `${stackRatio * 100}%`,
                height: "100%",
                backgroundColor: stackColor,
                borderRadius: 16,
                boxShadow: `0 0 20px ${stackColor}66`,
                transition: "width 0.1s",
              }}
            />
          </div>
          <div
            style={{
              fontFamily,
              fontSize: 48,
              fontWeight: 800,
              color: stackColor,
              textShadow: `0 0 15px ${stackColor}44`,
            }}
          >
            {Math.round(currentStack)}BB
          </div>
        </div>

        {/* Blind counter - top right */}
        <div
          style={{
            opacity: blindAppear,
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-end",
            gap: 8,
          }}
        >
          <div
            style={{
              fontFamily,
              fontSize: 28,
              fontWeight: 600,
              color: "rgba(255,255,255,0.6)",
              letterSpacing: "0.1em",
            }}
          >
            BLIND LEVEL
          </div>
          <div
            style={{
              fontFamily,
              fontSize: 72,
              fontWeight: 900,
              color: blindLevel >= 10 ? "#ef4444" : blindLevel >= 7 ? "#f59e0b" : "#ffffff",
              transform: `scale(${blindPulse})`,
              textShadow: blindLevel >= 10
                ? "0 0 20px rgba(239,68,68,0.5)"
                : blindLevel >= 7
                  ? "0 0 20px rgba(245,158,11,0.5)"
                  : "none",
            }}
          >
            Lv.{blindLevel}
          </div>
        </div>
      </div>

      {/* Center - All-in button */}
      <div
        style={{
          position: "relative",
          marginTop: 200,
          transform: `scale(${btnScale * warnPulse}) translate(${shakeX}px, ${shakeY}px) rotate(${shakeRotate}deg)`,
          opacity: btnOpacity,
        }}
      >
        {/* Warning glow ring */}
        {warnOpacity > 0 && (
          <div
            style={{
              position: "absolute",
              top: -20,
              left: -20,
              right: -20,
              bottom: -20,
              borderRadius: "50%",
              border: `4px solid rgba(239,68,68,${warnOpacity * 0.7})`,
              boxShadow: `0 0 ${30 + Math.sin((frame - warningStart) * 0.3) * 15}px rgba(239,68,68,${warnOpacity * 0.5}), inset 0 0 20px rgba(239,68,68,${warnOpacity * 0.2})`,
            }}
          />
        )}

        {/* Button */}
        <div
          style={{
            width: 300,
            height: 300,
            borderRadius: "50%",
            background: `radial-gradient(circle at 40% 35%, #2a3a5c, #1a2440)`,
            border: `3px solid ${frame >= warningStart ? "rgba(239,68,68,0.8)" : "rgba(255,255,255,0.2)"}`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: frame >= warningStart
              ? "0 0 40px rgba(239,68,68,0.3), inset 0 2px 4px rgba(255,255,255,0.1)"
              : "0 8px 32px rgba(0,0,0,0.5), inset 0 2px 4px rgba(255,255,255,0.1)",
            opacity: blink,
          }}
        >
          <div
            style={{
              fontFamily,
              fontSize: 56,
              fontWeight: 900,
              color: btnTextColor,
              letterSpacing: "0.08em",
              textShadow: frame >= warningStart
                ? "0 0 20px rgba(239,68,68,0.6)"
                : "0 0 10px rgba(255,255,255,0.3)",
            }}
          >
            {btnText}
          </div>
          <div
            style={{
              fontFamily,
              fontSize: 36,
              fontWeight: 700,
              color: "rgba(255,255,255,0.4)",
              marginTop: 10,
              letterSpacing: "0.15em",
            }}
          >
            ALL-IN
          </div>
        </div>
      </div>

      {/* Bottom text */}
      <div
        style={{
          position: "absolute",
          bottom: -10,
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
            fontSize: 48,
            fontWeight: 800,
            color: "#ffffff",
            textShadow: "0 0 30px rgba(239,68,68,0.4), 0 2px 8px rgba(0,0,0,0.6)",
            letterSpacing: "0.02em",
          }}
        >
          {bottomText}
        </div>
      </div>
    </div>
  );
};
