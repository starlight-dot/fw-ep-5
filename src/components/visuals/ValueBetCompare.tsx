import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

interface ValueBetCompareProps {
  visualData: {
    good: {
      label: string;
      message: string;
      summary: string;
    };
    bad: {
      label: string;
      message: string;
      summary: string;
    };
  };
  accentColor: string;
}

export const ValueBetCompare: React.FC<ValueBetCompareProps> = ({
  visualData,
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Divider animation
  const dividerProgress = spring({
    frame: frame - 5,
    fps,
    config: { damping: 15, stiffness: 60, mass: 1 },
  });

  // Left side (good) animations
  const leftLabelProgress = spring({
    frame: frame - 15,
    fps,
    config: { damping: 12, stiffness: 80, mass: 0.8 },
  });
  const leftBubbleProgress = spring({
    frame: frame - 30,
    fps,
    config: { damping: 12, stiffness: 60, mass: 1 },
  });
  const leftSummaryProgress = spring({
    frame: frame - 50,
    fps,
    config: { damping: 15, stiffness: 70, mass: 1 },
  });

  // Right side (bad) animations - delayed
  const rightLabelProgress = spring({
    frame: frame - Math.round(fps * 11),
    fps,
    config: { damping: 12, stiffness: 80, mass: 0.8 },
  });
  const rightBubbleProgress = spring({
    frame: frame - Math.round(fps * 11.5),
    fps,
    config: { damping: 12, stiffness: 60, mass: 1 },
  });
  const rightSummaryProgress = spring({
    frame: frame - Math.round(fps * 12.5),
    fps,
    config: { damping: 15, stiffness: 70, mass: 1 },
  });

  const goodColor = "#22c55e";
  const badColor = "#ef4444";

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Background gradient split */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: `linear-gradient(90deg, rgba(20,80,60,0.25) 0%, rgba(20,80,60,0.1) 48%, rgba(80,20,40,0.1) 52%, rgba(80,20,40,0.25) 100%)`,
        }}
      />

      {/* Center divider */}
      <div
        style={{
          position: "absolute",
          top: "5%",
          bottom: "5%",
          left: "50%",
          width: 2,
          background: `linear-gradient(180deg, transparent, rgba(255,255,255,0.2), transparent)`,
          transform: `translateX(-50%) scaleY(${dividerProgress})`,
          transformOrigin: "center center",
        }}
      />

      {/* Left side - Good */}
      <div
        style={{
          width: "50%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "40px 50px",
          gap: 30,
        }}
      >
        {/* Label */}
        <div
          style={{
            fontFamily,
            fontSize: 36,
            fontWeight: 800,
            color: goodColor,
            opacity: interpolate(leftLabelProgress, [0, 1], [0, 1]),
            transform: `translateY(${interpolate(leftLabelProgress, [0, 1], [-20, 0])}px)`,
            textShadow: `0 0 20px ${goodColor}44`,
          }}
        >
          {visualData.good.label}
        </div>

        {/* Quote style message */}
        <div
          style={{
            position: "relative",
            maxWidth: 520,
            width: "100%",
            padding: "10px 40px",
            opacity: interpolate(leftBubbleProgress, [0, 1], [0, 1]),
            transform: `scale(${interpolate(leftBubbleProgress, [0, 1], [0.85, 1])})`,
          }}
        >
          <span
            style={{
              position: "absolute",
              top: -30,
              left: 0,
              fontSize: 120,
              fontWeight: 800,
              color: `${goodColor}55`,
              lineHeight: 1,
              fontFamily: "Georgia, serif",
            }}
          >
            {"\u201C"}
          </span>
          <div
            style={{
              fontFamily,
              fontSize: 28,
              fontWeight: 600,
              color: "rgba(255,255,255,0.9)",
              lineHeight: 1.6,
              whiteSpace: "pre-line",
              textAlign: "center",
            }}
          >
            {visualData.good.message}
          </div>
          <span
            style={{
              position: "absolute",
              bottom: -50,
              right: 0,
              fontSize: 120,
              fontWeight: 800,
              color: `${goodColor}55`,
              lineHeight: 1,
              fontFamily: "Georgia, serif",
            }}
          >
            {"\u201D"}
          </span>
        </div>

        {/* Divider */}
        <div
          style={{
            width: "60%",
            height: 2,
            background: `linear-gradient(90deg, transparent, ${goodColor}66, transparent)`,
            opacity: interpolate(leftSummaryProgress, [0, 1], [0, 1]),
          }}
        />

        {/* Summary */}
        <div
          style={{
            fontFamily,
            fontSize: 32,
            fontWeight: 700,
            color: goodColor,
            textAlign: "center",
            whiteSpace: "nowrap",
            opacity: interpolate(leftSummaryProgress, [0, 1], [0, 1]),
            transform: `translateY(${interpolate(leftSummaryProgress, [0, 1], [15, 0])}px)`,
          }}
        >
          {visualData.good.summary}
        </div>
      </div>

      {/* Right side - Bad */}
      <div
        style={{
          width: "50%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "40px 50px",
          gap: 30,
        }}
      >
        {/* Label */}
        <div
          style={{
            fontFamily,
            fontSize: 36,
            fontWeight: 800,
            color: badColor,
            opacity: interpolate(rightLabelProgress, [0, 1], [0, 1]),
            transform: `translateY(${interpolate(rightLabelProgress, [0, 1], [-20, 0])}px)`,
            textShadow: `0 0 20px ${badColor}44`,
          }}
        >
          {visualData.bad.label}
        </div>

        {/* Quote style message */}
        <div
          style={{
            position: "relative",
            maxWidth: 520,
            width: "100%",
            padding: "10px 40px",
            opacity: interpolate(rightBubbleProgress, [0, 1], [0, 1]),
            transform: `scale(${interpolate(rightBubbleProgress, [0, 1], [0.85, 1])})`,
          }}
        >
          <span
            style={{
              position: "absolute",
              top: -30,
              left: 0,
              fontSize: 120,
              fontWeight: 800,
              color: `${badColor}55`,
              lineHeight: 1,
              fontFamily: "Georgia, serif",
            }}
          >
            {"\u201C"}
          </span>
          <div
            style={{
              fontFamily,
              fontSize: 28,
              fontWeight: 600,
              color: "rgba(255,255,255,0.9)",
              lineHeight: 1.6,
              whiteSpace: "pre-line",
              textAlign: "center",
            }}
          >
            {visualData.bad.message}
          </div>
          <span
            style={{
              position: "absolute",
              bottom: -50,
              right: 0,
              fontSize: 120,
              fontWeight: 800,
              color: `${badColor}55`,
              lineHeight: 1,
              fontFamily: "Georgia, serif",
            }}
          >
            {"\u201D"}
          </span>
        </div>

        {/* Divider */}
        <div
          style={{
            width: "60%",
            height: 2,
            background: `linear-gradient(90deg, transparent, ${badColor}66, transparent)`,
            opacity: interpolate(rightSummaryProgress, [0, 1], [0, 1]),
          }}
        />

        {/* Summary */}
        <div
          style={{
            fontFamily,
            fontSize: 32,
            fontWeight: 700,
            color: badColor,
            textAlign: "center",
            whiteSpace: "nowrap",
            opacity: interpolate(rightSummaryProgress, [0, 1], [0, 1]),
            transform: `translateY(${interpolate(rightSummaryProgress, [0, 1], [15, 0])}px)`,
          }}
        >
          {visualData.bad.summary}
        </div>
      </div>
    </div>
  );
};
