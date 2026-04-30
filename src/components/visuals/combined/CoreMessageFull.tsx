import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../../Root";
import { DecisionFrame } from "../DecisionFrame";
import { getPhaseSplit, getCrossfade } from "./phaseHelper";

interface CoreMessageFullProps {
  visualData: {
    quote: string;
    step1: string;
    step2: string;
    branches: Array<{
      condition: string;
      action: string;
      color: string;
    }>;
    footnote: string;
    phaseRatio: number;
  };
  accentColor: string;
  audioDurationSec?: number;
}

export const CoreMessageFull: React.FC<CoreMessageFullProps> = ({
  visualData,
  accentColor,
  audioDurationSec,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const totalFrames = Math.ceil((audioDurationSec ?? 48) * fps);
  const { first } = getPhaseSplit(visualData.phaseRatio, totalFrames);
  const { first: aOp, second: bOp } = getCrossfade(frame, first, 8);

  // Phase 1: quote card animations
  const cardP = spring({
    frame: frame - 5,
    fps,
    config: { damping: 14, stiffness: 80, mass: 1.1 },
  });
  const cardOp = interpolate(cardP, [0, 1], [0, 1]);
  const cardScale = interpolate(cardP, [0, 1], [0.88, 1]);

  const textP = spring({
    frame: frame - 30,
    fps,
    config: { damping: 15, stiffness: 80, mass: 1 },
  });
  const textOp = interpolate(textP, [0, 1], [0, 1]);
  const textY = interpolate(textP, [0, 1], [14, 0]);

  const quoteLines = visualData.quote.split("\n");

  return (
    <AbsoluteFill>
      {/* Phase 1: Quote card */}
      <AbsoluteFill style={{ opacity: aOp }}>
        <AbsoluteFill
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "60px 80px",
            position: "relative",
          }}
        >
          <div
            style={{
              position: "absolute",
              width: 900,
              height: 900,
              borderRadius: "50%",
              background: `radial-gradient(circle, ${accentColor}15, transparent)`,
              filter: "blur(100px)",
              zIndex: 0,
            }}
          />
          <div
            style={{
              position: "relative",
              padding: "80px 90px",
              maxWidth: 1400,
              background: `linear-gradient(135deg, ${accentColor}15, ${accentColor}05)`,
              border: `2px solid ${accentColor}`,
              borderRadius: 28,
              boxShadow: `0 0 60px ${accentColor}44, inset 0 0 40px ${accentColor}15`,
              opacity: cardOp,
              transform: `scale(${cardScale})`,
              zIndex: 1,
            }}
          >
            <div
              style={{
                position: "absolute",
                top: -30,
                left: 40,
                fontSize: 200,
                fontFamily,
                fontWeight: 900,
                color: accentColor,
                lineHeight: 1,
                textShadow: `0 0 30px ${accentColor}66`,
              }}
            >
              “
            </div>
            <div
              style={{
                position: "absolute",
                bottom: -90,
                right: 40,
                fontSize: 200,
                fontFamily,
                fontWeight: 900,
                color: accentColor,
                lineHeight: 1,
                textShadow: `0 0 30px ${accentColor}66`,
              }}
            >
              ”
            </div>
            <div
              style={{
                opacity: textOp,
                transform: `translateY(${textY}px)`,
                padding: "0 60px",
              }}
            >
              {quoteLines.map((line, i) => {
                const isHighlight =
                  line.includes("플레이") || line.includes("결과");
                const isLast = i === quoteLines.length - 1;
                return (
                  <div
                    key={i}
                    style={{
                      fontFamily,
                      fontSize: 54,
                      fontWeight: isHighlight && isLast ? 900 : 700,
                      color:
                        isHighlight && isLast ? accentColor : "#ffffff",
                      lineHeight: 1.45,
                      letterSpacing: "-0.02em",
                      textAlign: "center",
                      textShadow:
                        isHighlight && isLast
                          ? `0 0 30px ${accentColor}66`
                          : "0 2px 10px rgba(0,0,0,0.5)",
                    }}
                  >
                    {line}
                  </div>
                );
              })}
            </div>
          </div>
        </AbsoluteFill>
      </AbsoluteFill>

      {/* Phase 2: Decision frame */}
      <AbsoluteFill style={{ opacity: bOp }}>
        <DecisionFrame
          visualData={{
            step1: visualData.step1,
            step2: visualData.step2,
            branches: visualData.branches,
            footnote: visualData.footnote,
          }}
          accentColor={accentColor}
          startFrame={first}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
