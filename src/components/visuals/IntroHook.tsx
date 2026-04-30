import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

interface HookItem {
  text: string;
  icon: "crash" | "wallet" | "question" | "fog" | "none";
  highlight?: boolean;
}

interface IntroHookProps {
  visualData: {
    items: Array<HookItem>;
  };
  accentColor: string;
  audioDurationSec?: number;
  startFrame?: number;
}

export const IntroHook: React.FC<IntroHookProps> = ({
  visualData,
  accentColor,
  audioDurationSec,
  startFrame = 0,
}) => {
  const rawFrame = useCurrentFrame();
  const frame = rawFrame - startFrame;
  const { fps } = useVideoConfig();

  const totalFrames = Math.ceil((audioDurationSec ?? 11) * fps);

  const regularItems = visualData.items.filter((i) => !i.highlight);
  const highlightItem = visualData.items.find((i) => i.highlight);

  // Regular items: 처음 54% 동안 순차 등장
  const regularRegion = Math.floor(totalFrames * 0.54);
  const slotPer = Math.max(Math.floor(regularRegion / regularItems.length), 20);

  // Highlight: 54% 지점부터 등장
  const highlightStart = Math.floor(totalFrames * 0.54);

  const highlightP = spring({
    frame: frame - highlightStart,
    fps,
    config: { damping: 12, stiffness: 70, mass: 1.2 },
  });
  const highlightOp = interpolate(highlightP, [0, 1], [0, 1]);
  const highlightScale = interpolate(highlightP, [0, 1], [0.82, 1]);

  // Regular items dim when highlight appears
  const regularDim = highlightItem
    ? interpolate(
        frame,
        [highlightStart - 6, highlightStart + 14],
        [1, 0.18],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
      )
    : 1;

  return (
    <AbsoluteFill
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "60px 80px",
      }}
    >
      {/* Radial glow behind */}
      <div
        style={{
          position: "absolute",
          width: 1100,
          height: 1100,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${accentColor}0f, transparent)`,
          filter: "blur(100px)",
          opacity: highlightOp * 0.8 + 0.2,
          zIndex: 0,
        }}
      />

      {/* Regular items - vertical stack */}
      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "60px 80px",
          gap: 28,
          opacity: regularDim,
          zIndex: 1,
        }}
      >
        {regularItems.map((item, i) => {
          const startAt = 8 + i * slotPer;
          const p = spring({
            frame: frame - startAt,
            fps,
            config: { damping: 14, stiffness: 80, mass: 1 },
          });
          const op = interpolate(p, [0, 1], [0, 1]);
          const x = interpolate(p, [0, 1], [-40, 0]);

          return (
            <KeywordRow
              key={i}
              item={item}
              accentColor={accentColor}
              opacity={op}
              translateX={x}
            />
          );
        })}
      </AbsoluteFill>

      {/* Highlight overlay */}
      {highlightItem && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            opacity: highlightOp,
            transform: `scale(${highlightScale})`,
            zIndex: 2,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              fontFamily,
              fontSize: 156,
              fontWeight: 900,
              color: accentColor,
              textAlign: "center",
              letterSpacing: "-0.04em",
              lineHeight: 1.1,
              textShadow: `0 0 60px ${accentColor}99, 0 0 140px ${accentColor}55, 0 4px 20px rgba(0,0,0,0.6)`,
              whiteSpace: "pre-line",
            }}
          >
            {highlightItem.text}
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

const KeywordRow: React.FC<{
  item: HookItem;
  accentColor: string;
  opacity: number;
  translateX: number;
}> = ({ item, accentColor, opacity, translateX }) => {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 40,
        opacity,
        transform: `translateX(${translateX}px)`,
        width: "100%",
        maxWidth: 700,
        padding: "16px 32px",
        background: "rgba(255,255,255,0.04)",
        border: "1px solid rgba(255,255,255,0.1)",
        borderRadius: 16,
      }}
    >
      <div
        style={{
          width: 120,
          height: 120,
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <IconGraphic kind={item.icon} accentColor={accentColor} />
      </div>
      <div
        style={{
          fontFamily,
          fontSize: 56,
          fontWeight: 800,
          color: "#ffffff",
          letterSpacing: "-0.02em",
          lineHeight: 1.2,
          textShadow: "0 2px 12px rgba(0,0,0,0.5)",
          flex: 1,
        }}
      >
        {item.text}
      </div>
    </div>
  );
};

const IconGraphic: React.FC<{
  kind: HookItem["icon"];
  accentColor: string;
}> = ({ kind, accentColor }) => {
  if (kind === "none") return null;

  if (kind === "crash") {
    return (
      <svg viewBox="0 0 120 120" width="120" height="120">
        <rect x="8" y="8" width="104" height="104" fill="rgba(255,255,255,0.04)" rx="8" />
        <line x1="16" y1="32" x2="104" y2="32" stroke="rgba(255,255,255,0.08)" strokeWidth="1" strokeDasharray="2 4" />
        <line x1="16" y1="60" x2="104" y2="60" stroke="rgba(255,255,255,0.08)" strokeWidth="1" strokeDasharray="2 4" />
        <line x1="16" y1="88" x2="104" y2="88" stroke="rgba(255,255,255,0.08)" strokeWidth="1" strokeDasharray="2 4" />
        <path
          d="M 16 30 L 36 42 L 54 36 L 70 64 L 86 88 L 102 100"
          fill="none"
          stroke="#ef4444"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter="drop-shadow(0 0 6px rgba(239,68,68,0.5))"
        />
        <path
          d="M 102 100 L 90 96 M 102 100 L 98 88"
          stroke="#ef4444"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (kind === "wallet") {
    return (
      <svg viewBox="0 0 120 120" width="120" height="120">
        <rect
          x="20"
          y="42"
          width="80"
          height="56"
          rx="8"
          fill="rgba(255,255,255,0.06)"
          stroke="rgba(255,255,255,0.35)"
          strokeWidth="3"
        />
        <path
          d="M 20 50 L 100 50 L 96 36 L 24 36 Z"
          fill="rgba(255,255,255,0.04)"
          stroke="rgba(255,255,255,0.35)"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <line x1="32" y1="72" x2="88" y2="72" stroke="rgba(239,68,68,0.6)" strokeWidth="3" strokeDasharray="4 4" strokeLinecap="round" />
        <circle cx="60" cy="88" r="6" fill={accentColor} opacity="0.7" />
      </svg>
    );
  }

  if (kind === "question") {
    return (
      <svg viewBox="0 0 120 120" width="120" height="120">
        <circle
          cx="60"
          cy="60"
          r="48"
          fill="rgba(255,255,255,0.04)"
          stroke={accentColor}
          strokeWidth="3"
          opacity="0.75"
        />
        <text
          x="60"
          y="82"
          fontSize="68"
          fontWeight="900"
          fill={accentColor}
          textAnchor="middle"
          fontFamily="sans-serif"
          filter="drop-shadow(0 0 10px rgba(232,184,74,0.7))"
        >
          ?
        </text>
      </svg>
    );
  }

  if (kind === "fog") {
    return (
      <svg viewBox="0 0 120 120" width="120" height="120">
        <line x1="20" y1="100" x2="100" y2="100" stroke="rgba(255,255,255,0.25)" strokeWidth="2" strokeDasharray="2 4" />
        <path
          d="M 60 100 L 60 70 L 32 36"
          fill="none"
          stroke="rgba(255,255,255,0.55)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="4 4"
        />
        <path
          d="M 60 70 L 88 36"
          fill="none"
          stroke="rgba(255,255,255,0.55)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="4 4"
        />
        <circle cx="60" cy="70" r="6" fill={accentColor} />
      </svg>
    );
  }

  return null;
};
