import React from "react";
import {
  Img,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

interface HighlightProps {
  visualData: {
    text: string;
    highlightColor?: string;
    sub?: string;
    icon?: string;
    iconX?: boolean;
    iconXDelay?: number;
    icons?: string[];
    bubbles?: { left: string; right: string };
    secondText?: string;
    secondDelay?: number;
    badge?: string;
    decorations?: string[];
    backgroundImage?: string;
    delaySec?: number;
    emphasisAtSec?: number;
    titleText?: string;
    questionMark?: string;
    titleHoldFrames?: number;
    mainTextDelay?: number;
  };
  accentColor: string;
}

export const Highlight: React.FC<HighlightProps> = ({ visualData, accentColor }) => {
  const { fps } = useVideoConfig();
  const delayFrames = Math.round((visualData.delaySec ?? 0) * fps);
  if (delayFrames > 0) {
    return (
      <Sequence from={delayFrames}>
        <HighlightCore visualData={visualData} accentColor={accentColor} />
      </Sequence>
    );
  }
  return <HighlightCore visualData={visualData} accentColor={accentColor} />;
};

const HighlightCore: React.FC<HighlightProps> = ({ visualData, accentColor }) => {
  // titleText가 있으면 질문→타이틀 이동 페이즈 애니메이션 사용
  if (visualData.titleText) {
    return <HighlightPhased visualData={visualData} accentColor={accentColor} />;
  }

  return <HighlightDefault visualData={visualData} accentColor={accentColor} />;
};

const HighlightPhased: React.FC<HighlightProps> = ({ visualData, accentColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const color = visualData.highlightColor || accentColor;

  const HOLD = visualData.titleHoldFrames ?? 150;
  const MORPH = 30;
  const MAIN_DELAY = visualData.mainTextDelay ?? 180;
  const SECOND_DELAY = visualData.secondDelay ?? 220;

  // 진입 페이드인 (? + 타이틀)
  const entryProgress = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 100, mass: 0.9 },
  });
  const entryOpacity = interpolate(entryProgress, [0, 1], [0, 1]);

  // 타이틀 변형: 중앙 → 상단 이동, fontSize 110 → 88
  const morphProgress = interpolate(
    frame,
    [HOLD, HOLD + MORPH],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const titleTopPercent = interpolate(morphProgress, [0, 1], [52, 10]);
  const titleSize = interpolate(morphProgress, [0, 1], [84, 64]);

  // ? 페이드아웃 (살짝 위로 이동)
  const questionOpacity = interpolate(morphProgress, [0, 1], [1, 0]) * entryOpacity;
  const questionTop = interpolate(morphProgress, [0, 1], [25, 15]);

  // 메인 텍스트 페이드인
  const mainProgress = spring({
    frame: frame - MAIN_DELAY,
    fps,
    config: { damping: 14, stiffness: 80, mass: 1 },
  });
  const mainOpacity = interpolate(mainProgress, [0, 1], [0, 1]);
  const mainTranslateY = interpolate(mainProgress, [0, 1], [20, 0]);

  // secondText 페이드인
  const secondProgress = spring({
    frame: frame - SECOND_DELAY,
    fps,
    config: { damping: 15, stiffness: 80, mass: 1 },
  });
  const secondOpacity = interpolate(secondProgress, [0, 1], [0, 1]);
  const secondTranslateY = interpolate(secondProgress, [0, 1], [20, 0]);

  const mainLines = visualData.text.split("\n");

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
      }}
    >
      {/* Radial glow */}
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: 800,
          height: 800,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${color}0a, transparent)`,
          filter: "blur(60px)",
          zIndex: 0,
        }}
      />

      {/* ? mark */}
      {visualData.questionMark && (
        <div
          style={{
            position: "absolute",
            top: `${questionTop}%`,
            left: "50%",
            transform: "translate(-50%, -50%)",
            fontFamily,
            fontSize: 340,
            fontWeight: 900,
            color: color,
            opacity: questionOpacity,
            textShadow: `0 0 60px ${color}88, 0 0 120px ${color}44`,
            lineHeight: 1,
            zIndex: 1,
          }}
        >
          {visualData.questionMark}
        </div>
      )}

      {/* Title */}
      <div
        style={{
          position: "absolute",
          top: `${titleTopPercent}%`,
          left: "50%",
          transform: "translate(-50%, -50%)",
          fontFamily,
          fontSize: titleSize,
          fontWeight: 800,
          color: "#ffffff",
          opacity: entryOpacity,
          textShadow: `0 0 40px ${color}55`,
          whiteSpace: "nowrap",
          letterSpacing: "-0.02em",
          zIndex: 2,
        }}
      >
        {visualData.titleText}
      </div>

      {/* Main text */}
      <div
        style={{
          position: "absolute",
          top: "52%",
          left: "50%",
          transform: `translate(-50%, calc(-50% + ${mainTranslateY}px))`,
          opacity: mainOpacity,
          width: "90%",
          textAlign: "center",
          fontFamily,
          zIndex: 1,
        }}
      >
        {mainLines.map((line, i) => (
          <div
            key={i}
            style={{
              fontSize: 88,
              fontWeight: 900,
              color: color,
              lineHeight: 1.4,
              letterSpacing: "-0.02em",
              filter: `drop-shadow(0 0 30px ${color}44)`,
            }}
          >
            {line}
          </div>
        ))}
      </div>

      {/* Second text (하단) */}
      {visualData.secondText && (
        <div
          style={{
            position: "absolute",
            bottom: "10%",
            left: "50%",
            transform: `translate(-50%, ${secondTranslateY}px)`,
            opacity: secondOpacity,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 16,
            zIndex: 1,
          }}
        >
          <div
            style={{
              width: 200,
              height: 2,
              background: `linear-gradient(90deg, transparent, ${color}66, transparent)`,
              marginBottom: 8,
            }}
          />
          <div
            style={{
              fontFamily,
              fontSize: 60,
              fontWeight: 700,
              color: "rgba(255,255,255,0.9)",
              textAlign: "center",
              textShadow: `0 0 20px ${color}44`,
              whiteSpace: "nowrap",
            }}
          >
            {visualData.secondText}
          </div>
        </div>
      )}
    </div>
  );
};

const HighlightDefault: React.FC<HighlightProps> = ({ visualData, accentColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 1) 씬 시작: 중앙에 fontSize 120으로 페이드인 등장
  const entryProgress = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 100, mass: 0.9 },
  });
  const textOpacity = interpolate(entryProgress, [0, 1], [0, 1]);

  // 2) 10프레임 대기 후 30프레임에 걸쳐 타이틀 위치로 축소+상단 이동
  const MORPH_START = 10;
  const MORPH_DURATION = 30;
  const morphProgress = interpolate(
    frame,
    [MORPH_START, MORPH_START + MORPH_DURATION],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const baseFontSize = interpolate(morphProgress, [0, 1], [120, 88]);
  const baseTranslateY = interpolate(morphProgress, [0, 1], [0, -140]);

  // 3) (옵션) emphasisAtSec: 그 시점에 다시 위로 올라가며 커지는 강조 애니메이션
  const emphasisAtFrame =
    visualData.emphasisAtSec !== undefined
      ? Math.round(visualData.emphasisAtSec * fps)
      : null;
  const emphasisProgress =
    emphasisAtFrame !== null
      ? spring({
          frame: frame - emphasisAtFrame,
          fps,
          config: { damping: 14, stiffness: 70, mass: 1.1 },
        })
      : 0;
  const textFontSize =
    emphasisAtFrame !== null
      ? interpolate(emphasisProgress, [0, 1], [baseFontSize, 140])
      : baseFontSize;
  const textTranslateY =
    emphasisAtFrame !== null
      ? interpolate(emphasisProgress, [0, 1], [baseTranslateY, -240])
      : baseTranslateY;

  const underlineWidth = interpolate(frame, [20, 50], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const secondDelay = visualData.secondDelay ?? 40;
  const secondProgress = spring({
    frame: frame - secondDelay,
    fps,
    config: { damping: 12, stiffness: 80, mass: 1 },
  });
  const secondOpacity = interpolate(secondProgress, [0, 1], [0, 1]);
  const secondY = interpolate(secondProgress, [0, 1], [20, 0]);

  const badgeProgress = spring({
    frame: frame - (secondDelay + 35),
    fps,
    config: { damping: 10, stiffness: 120, mass: 0.8 },
  });
  const badgeScale = interpolate(badgeProgress, [0, 1], [0.3, 1]);
  const badgeOpacity = interpolate(badgeProgress, [0, 1], [0, 1]);

  const subProgress = spring({
    frame: frame - 40,
    fps,
    config: { damping: 15, stiffness: 80, mass: 1 },
  });
  const subY = interpolate(subProgress, [0, 1], [20, 0]);
  const subOpacity = interpolate(subProgress, [0, 1], [0, 1]);

  const iconProgress = spring({
    frame: frame - 3,
    fps,
    config: { damping: 12, stiffness: 100, mass: 0.8 },
  });
  const iconScale = interpolate(iconProgress, [0, 1], [0.5, 1]);
  const iconOpacity = interpolate(iconProgress, [0, 1], [0, 1]);

  const xDelay = visualData.iconXDelay ?? 30;
  const xProgress = spring({
    frame: frame - xDelay,
    fps,
    config: { damping: 10, stiffness: 120, mass: 0.8 },
  });
  const xScale = interpolate(xProgress, [0, 1], [0.3, 1]);
  const xOpacity = interpolate(xProgress, [0, 1], [0, 1]);

  const leftBubble = spring({ frame: frame - 15, fps, config: { damping: 12, stiffness: 80, mass: 1 } });
  const leftBubbleX = interpolate(leftBubble, [0, 1], [-40, 0]);
  const leftBubbleOpacity = interpolate(leftBubble, [0, 1], [0, 1]);

  const rightBubble = spring({ frame: frame - 25, fps, config: { damping: 12, stiffness: 80, mass: 1 } });
  const rightBubbleX = interpolate(rightBubble, [0, 1], [40, 0]);
  const rightBubbleOpacity = interpolate(rightBubble, [0, 1], [0, 1]);

  const lines = visualData.text.split("\n");
  const color = visualData.highlightColor || accentColor;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        gap: 16,
        padding: "0 80px",
        position: "relative",
      }}
    >
      {/* Radial glow background */}
      <div
        style={{
          position: "absolute",
          width: 600,
          height: 600,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${color}0a, transparent)`,
          filter: "blur(60px)",
          zIndex: 0,
        }}
      />

      {visualData.icons && visualData.icons.length >= 2 && (
        <div style={{ display: "flex", alignItems: "center", gap: 60, marginBottom: 20, zIndex: 1 }}>
          {visualData.icons.map((icon, i) => {
            const iconDelay = 5 + i * 12;
            const p = spring({ frame: frame - iconDelay, fps, config: { damping: 12, stiffness: 100, mass: 0.8 } });
            const s = interpolate(p, [0, 1], [0.5, 1]);
            const o = interpolate(p, [0, 1], [0, 1]);
            return (
              <Img key={i} src={staticFile(icon)} style={{ height: 160, transform: `scale(${s})`, opacity: o }} />
            );
          })}
        </div>
      )}
      {visualData.icon && (
        <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 20, zIndex: 1 }}>
          <Img src={staticFile(visualData.icon)} style={{ height: 200, transform: `scale(${iconScale})`, opacity: iconOpacity }} />
          {visualData.iconX && (
            <div style={{ position: "absolute", top: "50%", left: "50%", fontSize: 90, fontWeight: 900, color: "#ef4444", transform: `translate(-50%, -50%) scale(${xScale})`, opacity: xOpacity, textShadow: "0 0 30px rgba(239,68,68,0.6)" }}>
              FOLD
            </div>
          )}
        </div>
      )}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 100, width: "100%", zIndex: 1 }}>
        {visualData.bubbles && (
          <div style={{ position: "relative", transform: `translateX(${leftBubbleX}px)`, opacity: leftBubbleOpacity }}>
            <div style={{ fontFamily, fontSize: 42, fontWeight: 700, color: "rgba(255,255,255,0.85)", backgroundColor: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)", borderRadius: "50%", padding: "60px 65px", whiteSpace: "nowrap" }}>
              {visualData.bubbles.left}
            </div>
            <div style={{ position: "absolute", bottom: -20, right: 12, width: 28, height: 28, borderRadius: "50%", backgroundColor: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)" }} />
            <div style={{ position: "absolute", bottom: -38, right: -4, width: 18, height: 18, borderRadius: "50%", backgroundColor: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)" }} />
          </div>
        )}
        <div style={{ position: "relative", transform: `translateY(${textTranslateY}px)`, opacity: textOpacity, textAlign: "center" }}>
          {visualData.decorations && visualData.decorations.map((emoji, i) => {
            const positions = [
              { top: -70, left: -100 }, { top: -60, right: -90 }, { top: 10, left: -120 }, { top: 20, right: -110 },
              { bottom: -60, left: -80 }, { bottom: -70, right: -70 }, { top: -80, left: 80 }, { bottom: -50, right: 100 },
            ];
            const pos = positions[i % positions.length];
            const decoDelay = 8 + i * 4;
            const decoProgress = spring({ frame: frame - decoDelay, fps, config: { damping: 10, stiffness: 80, mass: 0.8 } });
            const decoScale = interpolate(decoProgress, [0, 1], [0, 1]);
            const decoOpacity = interpolate(decoProgress, [0, 1], [0, 0.9]);
            const floatY = Math.sin((frame + i * 20) * 0.06) * 10;
            const floatX = Math.cos((frame + i * 15) * 0.04) * 8;
            return (
              <div key={i} style={{ position: "absolute", fontSize: 52 + (i % 3) * 8, ...pos, transform: `scale(${decoScale}) translate(${floatX}px, ${floatY}px)`, opacity: decoOpacity, filter: `drop-shadow(0 0 12px ${color}66)` }}>
                {emoji}
              </div>
            );
          })}
          {lines.map((line, i) => (
            <div key={i} style={{ fontFamily, fontSize: textFontSize, fontWeight: 900, color: color, lineHeight: 1.8, letterSpacing: "-0.02em", filter: `drop-shadow(0 0 30px ${color}44)` }}>
              {line}
            </div>
          ))}
        </div>
        {visualData.bubbles && (
          <div style={{ position: "relative", transform: `translateX(${rightBubbleX}px)`, opacity: rightBubbleOpacity }}>
            <div style={{ fontFamily, fontSize: 42, fontWeight: 700, color: "rgba(255,255,255,0.85)", backgroundColor: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)", borderRadius: "50%", padding: "60px 65px", whiteSpace: "nowrap" }}>
              {visualData.bubbles.right}
            </div>
            <div style={{ position: "absolute", bottom: -20, left: 12, width: 28, height: 28, borderRadius: "50%", backgroundColor: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)" }} />
            <div style={{ position: "absolute", bottom: -38, left: -4, width: 18, height: 18, borderRadius: "50%", backgroundColor: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)" }} />
          </div>
        )}
      </div>

      {!visualData.secondText && (
        <div style={{ width: `${underlineWidth}%`, maxWidth: 600, height: 8, background: `linear-gradient(90deg, ${color}00, ${color}, ${color}00)`, borderRadius: 4, marginTop: 10, zIndex: 1 }} />
      )}

      {visualData.secondText && (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16, marginTop: 80, transform: `translateY(${secondY}px)`, opacity: secondOpacity, zIndex: 1 }}>
          {/* Separator line */}
          <div style={{ width: 200, height: 2, background: `linear-gradient(90deg, transparent, ${color}66, transparent)`, marginBottom: 8 }} />
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div style={{ fontFamily, fontSize: 72, fontWeight: 800, color: "rgba(255,255,255,0.9)", textAlign: "center", whiteSpace: "nowrap" }}>
                {visualData.secondText}
              </div>
              <svg style={{ width: "100%", height: 24, marginTop: 4, overflow: "visible" }} viewBox="0 0 500 24" preserveAspectRatio="none">
                <path d="M 3,14 C 30,8 55,18 90,10 C 125,3 155,16 195,9 C 235,2 260,17 305,11 C 345,5 375,18 415,8 C 445,3 475,15 497,10" fill="none" stroke="#ef4444" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="540" strokeDashoffset={interpolate(frame, [secondDelay + 10, secondDelay + 25], [540, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} style={{ filter: "drop-shadow(0 0 3px rgba(239,68,68,0.4))" }} />
                <path d="M 8,16 C 40,10 70,19 100,12 C 140,5 170,18 210,11 C 250,4 285,17 320,12 C 360,7 390,19 430,10 C 460,5 485,14 495,12" fill="none" stroke="#ef4444" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" opacity="0.4" strokeDasharray="540" strokeDashoffset={interpolate(frame, [secondDelay + 13, secondDelay + 28], [540, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
              </svg>
            </div>
            {visualData.badge && (
              <div style={{ position: "relative", alignSelf: "flex-end", transform: `scale(${badgeScale}) translate(-20px, -8px)`, opacity: badgeOpacity, whiteSpace: "nowrap", padding: "14px 24px" }}>
                <svg style={{ position: "absolute", top: "-10%", left: "-10%", width: "120%", height: "120%", overflow: "visible" }} viewBox="0 0 120 60">
                  <path d="M 18,30 C 20,12 40,4 62,5 C 84,6 108,14 110,30 C 112,46 88,56 62,55 C 36,54 12,48 14,32 C 16,20 38,10 58,8" fill="none" stroke="#ef4444" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="400" strokeDashoffset={interpolate(frame, [secondDelay + 35, secondDelay + 60], [400, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} style={{ filter: "drop-shadow(0 0 4px rgba(239,68,68,0.5))" }} />
                </svg>
                <span style={{ fontFamily, fontSize: 36, fontWeight: 800, color: color, position: "relative" }}>{visualData.badge}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {visualData.sub && (
        <div style={{ fontFamily, fontSize: 50, fontWeight: 600, color: "rgba(255,255,255,0.7)", textAlign: "center", marginTop: 16, transform: `translateY(${subY}px)`, opacity: subOpacity, zIndex: 1 }}>
          {visualData.sub}
        </div>
      )}
    </div>
  );
};
