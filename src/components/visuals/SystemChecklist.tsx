import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

interface SystemChecklistProps {
  visualData: {
    items?: {
      icon: string;
      title: string;
      description: string;
    }[];
    bottomText?: string;
    bottomTextStartFrame?: number;
    bottomTextUnderline?: boolean;
    cardStartFrame?: number;
    cardInterval?: number;
  };
  accentColor: string;
}

export const SystemChecklist: React.FC<SystemChecklistProps> = ({
  visualData,
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const items = visualData.items ?? [
    { icon: "📋", title: "레인지 기준", description: "어떤 핸드로 싸울지 미리 정한다" },
    { icon: "📊", title: "푸시폴드 트리거", description: "스택 몇 BB에서 올인할지 미리 정한다" },
    { icon: "🚫", title: "ICM 금지 구간", description: "버블에서 절대 콜하지 않을 상황을 미리 정한다" },
  ];

  const cardStart = visualData.cardStartFrame ?? 15;
  const cardInterval = visualData.cardInterval ?? 40;
  const bottomText = visualData.bottomText ?? "실전에서 고민하지 않는다. 이미 답이 있다.";
  const bottomTextStart = visualData.bottomTextStartFrame ?? cardStart + cardInterval * items.length + 30;

  // Bottom text animation
  const btProgress = spring({
    frame: frame - bottomTextStart,
    fps,
    config: { damping: 15, stiffness: 80, mass: 1 },
  });
  const btOpacity = interpolate(btProgress, [0, 1], [0, 1]);
  const btY = interpolate(btProgress, [0, 1], [20, 0]);

  // Underline draws after text appears
  const ulProgress = spring({
    frame: frame - (bottomTextStart + 25),
    fps,
    config: { damping: 15, stiffness: 60, mass: 1 },
  });
  const ulOpacity = interpolate(ulProgress, [0, 1], [0, 1]);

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
        padding: "20px 80px",
        gap: 28,
      }}
    >
      {/* Cards */}
      {items.map((item, i) => {
        const delay = cardStart + i * cardInterval;

        // Card slide in
        const cardSpring = spring({
          frame: frame - delay,
          fps,
          config: { damping: 12, stiffness: 80, mass: 1 },
        });
        const cardOpacity = interpolate(cardSpring, [0, 1], [0, 1]);
        const cardY = interpolate(cardSpring, [0, 1], [40, 0]);

        // Check animation (slightly after card)
        const checkSpring = spring({
          frame: frame - (delay + 15),
          fps,
          config: { damping: 8, stiffness: 150, mass: 1 },
        });
        const checkScale = interpolate(checkSpring, [0, 1], [3, 1]);
        const checkOpacity = interpolate(checkSpring, [0, 0.3, 1], [0, 1, 1]);

        // Card active glow
        const isActive = frame >= delay + 15;

        return (
          <div
            key={i}
            style={{
              opacity: cardOpacity,
              transform: `translateY(${cardY}px)`,
              width: 820,
              display: "flex",
              alignItems: "center",
              gap: 24,
              padding: "28px 36px",
              borderRadius: 20,
              background: isActive
                ? `linear-gradient(135deg, rgba(34,197,94,0.12), rgba(34,197,94,0.04))`
                : "rgba(255,255,255,0.04)",
              border: isActive
                ? "2px solid rgba(34,197,94,0.4)"
                : "2px solid rgba(255,255,255,0.08)",
              boxShadow: isActive
                ? "0 0 20px rgba(34,197,94,0.15)"
                : "none",
              transition: "all 0.3s",
            }}
          >
            {/* Number + Check */}
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: "50%",
                background: isActive ? "rgba(34,197,94,0.2)" : "rgba(255,255,255,0.08)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                position: "relative",
              }}
            >
              {checkOpacity > 0 ? (
                <span
                  style={{
                    fontSize: 32,
                    fontWeight: 900,
                    color: "#22c55e",
                    transform: `scale(${checkScale})`,
                    opacity: checkOpacity,
                  }}
                >
                  ✓
                </span>
              ) : (
                <span
                  style={{
                    fontFamily,
                    fontSize: 28,
                    fontWeight: 800,
                    color: "rgba(255,255,255,0.4)",
                  }}
                >
                  {i + 1}
                </span>
              )}
            </div>

            {/* Icon */}
            <span style={{ fontSize: 44, flexShrink: 0 }}>{item.icon}</span>

            {/* Text */}
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <div
                style={{
                  fontFamily,
                  fontSize: 34,
                  fontWeight: 800,
                  color: isActive ? "#22c55e" : "rgba(255,255,255,0.7)",
                }}
              >
                {item.title}
              </div>
              <div
                style={{
                  fontFamily,
                  fontSize: 26,
                  fontWeight: 500,
                  color: "rgba(255,255,255,0.5)",
                }}
              >
                {item.description}
              </div>
            </div>
          </div>
        );
      })}

      {/* Bottom text with hand-drawn underline & star */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: btOpacity,
          transform: `translateY(${btY}px)`,
        }}
      >
        <div
          style={{
            position: "relative",
            display: "inline-block",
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
          {/* Hand-drawn rough underline */}
          {visualData.bottomTextUnderline && (
            <svg
              width="100%"
              height="20"
              style={{
                position: "absolute",
                bottom: -12,
                left: 0,
                opacity: ulOpacity,
              }}
              viewBox="0 0 800 20"
              preserveAspectRatio="none"
            >
              <path
                d={`M 5 10 Q 60 2, 120 14 Q 180 22, 260 8 Q 340 0, 420 15 Q 500 24, 580 7 Q 660 -2, 740 12 Q 780 18, 795 9`}
                stroke={accentColor}
                strokeWidth="6"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.8"
              />
              <path
                d={`M 15 13 Q 90 5, 170 16 Q 250 23, 340 9 Q 430 1, 520 17 Q 600 24, 690 8 Q 760 3, 790 12`}
                stroke={accentColor}
                strokeWidth="3.5"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.35"
              />
              <path
                d={`M 30 8 Q 130 18, 230 6 Q 350 -1, 470 16 Q 570 21, 680 5 Q 750 1, 785 10`}
                stroke={accentColor}
                strokeWidth="2"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.2"
              />
            </svg>
          )}
        </div>
      </div>
    </div>
  );
};
