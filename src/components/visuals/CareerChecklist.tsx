import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

interface CareerChecklistProps {
  visualData: {
    items?: {
      icon: string;
      title: string;
      description: string;
    }[];
    bottomText?: string;
    bottomTextStartFrame?: number;
    cardStartFrame?: number;
    cardInterval?: number;
  };
  accentColor: string;
}

export const CareerChecklist: React.FC<CareerChecklistProps> = ({
  visualData,
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const items = visualData.items ?? [
    { icon: "📈", title: "성장 곡선", description: "이 선택이 나를 성장시키는가" },
    { icon: "🏭", title: "산업의 장기성", description: "10년 후에도 유효한 시장인가" },
    { icon: "💪", title: "역량 축적", description: "쌓이는 경험인가, 소모되는 경험인가" },
    { icon: "🔄", title: "실패 시 회복 비용", description: "잘못됐을 때 되돌아올 수 있는가" },
  ];

  const cardStart = visualData.cardStartFrame ?? 30;
  const cardInterval = visualData.cardInterval ?? 15;
  const bottomText = visualData.bottomText ?? "";
  const bottomTextStart = visualData.bottomTextStartFrame ?? cardStart + cardInterval * items.length + 30;

  // Bottom text animation
  const btProgress = spring({
    frame: frame - bottomTextStart,
    fps,
    config: { damping: 15, stiffness: 80, mass: 1 },
  });
  const btOpacity = interpolate(btProgress, [0, 1], [0, 1]);
  const btY = interpolate(btProgress, [0, 1], [20, 0]);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "flex-end",
        position: "relative",
        padding: "20px 60px 60px 60px",
      }}
    >
      {/* 2x2 Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 28,
          width: 920,
        }}
      >
        {items.map((item, i) => {
          const delay = cardStart + i * cardInterval;

          // Card appear
          const cardSpring = spring({
            frame: frame - delay,
            fps,
            config: { damping: 12, stiffness: 80, mass: 1 },
          });
          const cardOpacity = interpolate(cardSpring, [0, 1], [0, 1]);
          const cardScale = interpolate(cardSpring, [0, 1], [0.85, 1]);

          // Check animation (after card)
          const checkSpring = spring({
            frame: frame - (delay + 12),
            fps,
            config: { damping: 8, stiffness: 150, mass: 1 },
          });
          const checkScale = interpolate(checkSpring, [0, 1], [3, 1]);
          const checkOpacity = interpolate(checkSpring, [0, 0.3, 1], [0, 1, 1]);

          const isActive = frame >= delay + 12;

          // 3x blink at frame 460
          const blinkStart = 460;
          const blinkInterval = 12;
          let blinkGlow = 0;
          for (let b = 0; b < 3; b++) {
            const bFrame = frame - (blinkStart + b * blinkInterval);
            if (bFrame >= 0 && bFrame < blinkInterval) {
              blinkGlow = Math.sin((bFrame / blinkInterval) * Math.PI);
            }
          }

          return (
            <div
              key={i}
              style={{
                opacity: cardOpacity,
                transform: `scale(${cardScale + blinkGlow * 0.03})`,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 14,
                padding: "32px 24px",
                borderRadius: 20,
                background: isActive
                  ? `linear-gradient(135deg, ${accentColor}${Math.round(24 + blinkGlow * 40).toString(16).padStart(2, "0")}, ${accentColor}08)`
                  : "rgba(255,255,255,0.04)",
                border: isActive
                  ? `2px solid ${accentColor}${Math.round(102 + blinkGlow * 100).toString(16).padStart(2, "0")}`
                  : "2px solid rgba(255,255,255,0.08)",
                boxShadow: isActive
                  ? `0 0 ${24 + blinkGlow * 30}px ${accentColor}${Math.round(34 + blinkGlow * 80).toString(16).padStart(2, "0")}`
                  : "none",
                position: "relative",
              }}
            >
              {/* Check badge */}
              {checkOpacity > 0 && (
                <div
                  style={{
                    position: "absolute",
                    top: 12,
                    right: 14,
                    width: 36,
                    height: 36,
                    borderRadius: "50%",
                    background: "rgba(34,197,94,0.2)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transform: `scale(${checkScale})`,
                    opacity: checkOpacity,
                  }}
                >
                  <span
                    style={{
                      fontSize: 22,
                      fontWeight: 900,
                      color: "#22c55e",
                    }}
                  >
                    ✓
                  </span>
                </div>
              )}

              {/* Icon */}
              <span style={{ fontSize: 52 }}>{item.icon}</span>

              {/* Title */}
              <div
                style={{
                  fontFamily,
                  fontSize: 32,
                  fontWeight: 800,
                  color: isActive ? accentColor : "rgba(255,255,255,0.7)",
                  textAlign: "center",
                }}
              >
                {item.title}
              </div>

              {/* Description */}
              <div
                style={{
                  fontFamily,
                  fontSize: 24,
                  fontWeight: 500,
                  color: "rgba(255,255,255,0.5)",
                  textAlign: "center",
                  lineHeight: 1.4,
                }}
              >
                {item.description}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom text */}
      {bottomText && (
        <div
          style={{
            position: "absolute",
            bottom: 10,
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
      )}
    </div>
  );
};
