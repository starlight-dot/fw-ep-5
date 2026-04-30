import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

interface TimelineProps {
  visualData: {
    events: Array<{
      year: string;
      label: string;
      icon: string;
      description?: string;
      color?: string;
    }>;
  };
  accentColor: string;
  audioDurationSec?: number;
}

export const Timeline: React.FC<TimelineProps> = ({
  visualData,
  accentColor,
  audioDurationSec,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const events = visualData.events;
  const CARD_W = 340;
  const CARD_GAP = 80;
  const TOTAL_CARDS_W = events.length * CARD_W + (events.length - 1) * CARD_GAP;
  const LINE_W = TOTAL_CARDS_W + 120;

  const lineProgress = spring({
    frame: frame - 10,
    fps,
    config: { damping: 30, stiffness: 20, mass: 2 },
  });

  // 순차 페이드인: audioDurationSec가 있으면 씬 길이에 맞춰 카드 간격을 동적으로 계산
  // 없으면 기본값 사용 (카드 간격 4초, 페이드 2.67초)
  const N = events.length;
  const START_FRAME = 15;
  const END_MARGIN = 30; // 마지막 카드가 씬 끝 1초 전에는 완전히 보이도록
  const FADE_RATIO = 0.67; // fade = stagger * 0.67 (기존 80/120 비율 유지)
  let CARD_STAGGER = 120;
  let CARD_FADE_FRAMES = 80;
  if (audioDurationSec && N > 1) {
    const totalFrames = audioDurationSec * fps * 0.5; // 앞쪽 절반 안에 카드 완성
    const available = totalFrames - END_MARGIN - START_FRAME;
    // start + (N-1)*stagger + fade = available, fade = stagger * FADE_RATIO
    // stagger = available / ((N - 1) + FADE_RATIO)
    CARD_STAGGER = Math.max(30, Math.floor(available / (N - 1 + FADE_RATIO)));
    CARD_FADE_FRAMES = Math.max(20, Math.floor(CARD_STAGGER * FADE_RATIO));
  }
  const cardProgresses = events.map((_, i) => {
    const start = START_FRAME + i * CARD_STAGGER;
    return interpolate(frame, [start, start + CARD_FADE_FRAMES], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  });

  // Dot positions: align with card centers
  const cardsStartX = (LINE_W - TOTAL_CARDS_W) / 2;
  const dotPositions = events.map((_, i) => cardsStartX + i * (CARD_W + CARD_GAP) + CARD_W / 2);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
      }}
    >
      {/* Cards row */}
      <div
        style={{
          display: "flex",
          flexDirection: "row",
          gap: 80,
          marginBottom: 30,
        }}
      >
        {events.map((event, i) => {
          const p = cardProgresses[i];
          const isLast = i === events.length - 1;
          const cardColor = event.color;
          const hasColor = !!cardColor;

          return (
            <div
              key={i}
              style={{
                width: 340,
                height: 240,
                flexShrink: 0,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                borderRadius: 20,
                background: hasColor
                  ? `linear-gradient(180deg, ${cardColor}28, ${cardColor}0a)`
                  : "rgba(255,255,255,0.06)",
                border: hasColor
                  ? `1px solid ${cardColor}66`
                  : "1px solid rgba(255,255,255,0.15)",
                boxShadow: hasColor ? `0 0 30px ${cardColor}22` : undefined,
                opacity: p,
              }}
            >
              <div
                style={{
                  fontSize: 56,
                  lineHeight: 1,
                  filter: hasColor
                    ? `drop-shadow(0 0 12px ${cardColor}aa)`
                    : undefined,
                }}
              >
                {event.icon}
              </div>
              <div
                style={{
                  fontFamily,
                  fontSize: 34,
                  fontWeight: 800,
                  color: "#fff",
                  textAlign: "center",
                  textShadow: hasColor ? `0 0 14px ${cardColor}66` : undefined,
                }}
              >
                {event.label}
              </div>
              {event.description && (
                <div
                  style={{
                    fontFamily,
                    fontSize: 24,
                    fontWeight: isLast ? 700 : 400,
                    color: hasColor
                      ? cardColor
                      : isLast
                      ? "#ef4444"
                      : "rgba(255,255,255,0.6)",
                    textAlign: "center",
                  }}
                >
                  {event.description}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Line + dots */}
      <div style={{ position: "relative", width: LINE_W, height: 22 }}>
        {/* Line: 이벤트별 color가 있으면 그라디언트로 시간 흐름 표현 */}
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: 0,
            width: `${lineProgress * 100}%`,
            height: 4,
            transform: "translateY(-50%)",
            background: events.some((e) => e.color)
              ? `linear-gradient(90deg, ${events
                  .map((e) => e.color || accentColor)
                  .join(", ")})`
              : `linear-gradient(90deg, ${accentColor}44, ${accentColor}, ${accentColor}44)`,
            boxShadow: `0 0 16px ${accentColor}44`,
          }}
        />

        {/* Year labels + dots below line */}
        {events.map((event, i) => {
          const x = dotPositions[i];
          const p = cardProgresses[i];
          const dotColor = event.color || accentColor;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: x,
                top: "50%",
                transform: "translateX(-50%)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                opacity: p,
              }}
            >
              {/* Dot - centered on line */}
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  width: 22,
                  height: 22,
                  borderRadius: "50%",
                  backgroundColor: dotColor,
                  boxShadow: `0 0 25px ${dotColor}`,
                  transform: "translateY(-50%)",
                }}
              />
              {/* Year label */}
              <div
                style={{
                  position: "absolute",
                  top: 22 + 12,
                  fontFamily,
                  fontSize: 36,
                  fontWeight: 800,
                  color: dotColor,
                  textShadow: `0 0 15px ${dotColor}44`,
                  whiteSpace: "nowrap",
                }}
              >
                {event.year}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
