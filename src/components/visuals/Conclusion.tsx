import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
  staticFile,
} from "remotion";
import { fontFamily } from "../../Root";

interface ConclusionProps {
  visualData: {
    mainText?: string;
    highlightWord?: string;
    highlightColor?: string;
    icons?: { icon: string; label: string }[];
    silhouetteStartFrame?: number;
    crackStartFrame?: number;
    shakeStopFrame?: number;
    iconStartFrame?: number;
    iconInterval?: number;
    mainStartFrame?: number;
    playerImage?: string;
  };
  accentColor: string;
}

export const Conclusion: React.FC<ConclusionProps> = ({
  visualData,
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const mainText = visualData.mainText ?? "결국 멘탈은 시스템";
  const highlightWord = visualData.highlightWord ?? "시스템";
  const highlightColor = visualData.highlightColor ?? "#22d3ee";
  const icons = visualData.icons ?? [
    { icon: "⚙️", label: "구조" },
    { icon: "📋", label: "기준" },
    { icon: "🎯", label: "결정" },
  ];
  const playerImage = visualData.playerImage ?? "POKER PLAYER.jpg";
  const silhouetteStart = visualData.silhouetteStartFrame ?? 10;
  const crackStart = visualData.crackStartFrame ?? 125;
  const shakeStop = visualData.shakeStopFrame ?? 270;
  const iconStartFrame = visualData.iconStartFrame ?? 10;
  const iconInterval = visualData.iconInterval ?? 20;
  const mainStart = visualData.mainStartFrame ?? 290;

  // === Image appear ===
  const silAppear = spring({
    frame: frame - silhouetteStart,
    fps,
    config: { damping: 12, stiffness: 60, mass: 1.2 },
  });
  const silOpacity = interpolate(silAppear, [0, 1], [0, 1]);
  const silScale = interpolate(silAppear, [0, 1], [0.85, 1]);

  // === Shake disabled ===
  const shakeX = 0;
  const shakeY = 0;

  // === Crack lines (appear at line 2, fade at line 3) ===
  const crackAppear = spring({
    frame: frame - crackStart,
    fps,
    config: { damping: 8, stiffness: 100, mass: 1 },
  });
  const crackOpacity = frame < shakeStop
    ? interpolate(crackAppear, [0, 1], [0, 0.5])
    : interpolate(frame, [shakeStop, shakeStop + 30], [0.5, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });

  // === Glow after shake stops ===
  const glowProgress = spring({
    frame: frame - shakeStop,
    fps,
    config: { damping: 15, stiffness: 40, mass: 1.5 },
  });
  const glowOpacity = interpolate(glowProgress, [0, 1], [0, 0.7]);
  const glowPulse = frame > shakeStop + 30
    ? 1 + Math.sin(frame * 0.05) * 0.12
    : 1;

  // === Main text ===
  const mainAppear = spring({
    frame: frame - mainStart,
    fps,
    config: { damping: 10, stiffness: 60, mass: 1.5 },
  });
  const mainOpacity = interpolate(mainAppear, [0, 1], [0, 1]);
  const mainScale = interpolate(mainAppear, [0, 1], [0.75, 1]);

  const parts = mainText.split(highlightWord);

  // === Particles ===
  const particles = Array.from({ length: 16 }).map((_, i) => {
    const angle = (i / 16) * Math.PI * 2;
    const radius = 200 + (i % 4) * 100;
    return {
      baseX: 50 + Math.cos(angle) * (radius / 19.2),
      baseY: 50 + Math.sin(angle) * (radius / 10.8),
      size: 3 + (i % 3) * 2,
      speed: 0.2 + (i % 5) * 0.1,
      phase: i * 0.7,
    };
  });

  const converge = interpolate(frame, [shakeStop, shakeStop + 80], [0, 0.6], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Image brightness transition
  const silColorProgress = interpolate(frame, [shakeStop, shakeStop + 40], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // === Icon positions — in the dark upper areas of the poker image ===
  // Image is ~1000x700, player is center-bottom. Dark areas: top-left, top-center, top-right
  const iconOverlayPositions = [
    { x: -340, y: -220 },
    { x: 0, y: -280 },
    { x: 340, y: -220 },
  ];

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
        overflow: "hidden",
      }}
    >
      {/* Background particles */}
      {particles.map((p, i) => {
        const floatX = Math.sin(frame * p.speed * 0.08 + p.phase) * 3;
        const floatY = Math.cos(frame * p.speed * 0.06 + p.phase) * 2;
        const cx = p.baseX + floatX;
        const cy = p.baseY + floatY;
        const px = interpolate(converge, [0, 0.6], [cx, cx + (50 - cx) * 0.5]);
        const py = interpolate(converge, [0, 0.6], [cy, cy + (40 - cy) * 0.5]);
        const pOpacity = interpolate(
          frame, [10, 40], [0, 0.1],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        );
        return (
          <div
            key={`p-${i}`}
            style={{
              position: "absolute",
              left: `${px}%`,
              top: `${py}%`,
              width: p.size,
              height: p.size,
              borderRadius: "50%",
              background: highlightColor,
              opacity: pOpacity + converge * 0.08,
            }}
          />
        );
      })}

      {/* Image area — top portion */}
      <div
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          marginTop: 50,
          opacity: silOpacity,
          transform: `scale(${silScale}) translate(${shakeX}px, ${shakeY}px)`,
        }}
      >
        {/* Glow behind image */}
        <div
          style={{
            position: "absolute",
            width: 1000 * glowPulse,
            height: 700 * glowPulse,
            borderRadius: "50%",
            background: `radial-gradient(circle, ${highlightColor}33 0%, ${highlightColor}11 40%, transparent 70%)`,
            opacity: glowOpacity,
          }}
        />

        {/* Crack lines SVG */}
        <svg
          width="1050"
          height="750"
          viewBox="0 0 400 400"
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            opacity: crackOpacity,
          }}
        >
          <path d="M140 100 L125 75 L115 80 L100 55" stroke="#ef4444" strokeWidth={2} fill="none" strokeLinecap="round" strokeDasharray={interpolate(crackAppear, [0, 1], [0, 120])} />
          <path d="M260 100 L275 72 L282 78 L298 52" stroke="#ef4444" strokeWidth={2} fill="none" strokeLinecap="round" strokeDasharray={interpolate(crackAppear, [0, 1], [0, 120])} />
          <path d="M100 200 L75 195 L70 205 L48 198" stroke="#f97316" strokeWidth={1.5} fill="none" strokeLinecap="round" strokeDasharray={interpolate(crackAppear, [0, 1], [0, 100])} />
          <path d="M300 200 L325 193 L330 208 L355 200" stroke="#f97316" strokeWidth={1.5} fill="none" strokeLinecap="round" strokeDasharray={interpolate(crackAppear, [0, 1], [0, 100])} />
          <path d="M130 290 L118 310 L108 305 L95 325" stroke="#ef4444" strokeWidth={1.5} fill="none" strokeLinecap="round" strokeDasharray={interpolate(crackAppear, [0, 1], [0, 100])} />
          <path d="M270 290 L280 312 L290 306 L305 325" stroke="#f97316" strokeWidth={1.5} fill="none" strokeLinecap="round" strokeDasharray={interpolate(crackAppear, [0, 1], [0, 100])} />
        </svg>

        {/* Player image */}
        <img
          src={staticFile(playerImage)}
          style={{
            width: 1000,
            height: 700,
            objectFit: "cover",
            objectPosition: "center 25%",
            position: "relative",
            zIndex: 1,
            borderRadius: 20,
            opacity: 0.75,
            filter: `brightness(${interpolate(silColorProgress, [0, 1], [0.85, 1.1])}) drop-shadow(0 0 ${glowOpacity * 50}px ${highlightColor})`,
          }}
        />

        {/* Floating icons — inside dark areas, appear with image */}
        {icons.slice(0, 3).map((item, idx) => {
          const iconAppear = spring({
            frame: frame - (iconStartFrame + idx * iconInterval),
            fps,
            config: { damping: 10, stiffness: 80, mass: 1 },
          });
          const iOpacity = interpolate(iconAppear, [0, 1], [0, 1]);
          const iScale = interpolate(iconAppear, [0, 1], [0.3, 1]);
          const pos = iconOverlayPositions[idx];
          const floatY = Math.sin((frame + idx * 40) * 0.04) * 10;
          const floatX = Math.cos((frame + idx * 30) * 0.03) * 5;

          return (
            <div
              key={idx}
              style={{
                position: "absolute",
                left: `calc(50% + ${pos.x + floatX}px)`,
                top: `calc(50% + ${pos.y + floatY}px)`,
                transform: `translate(-50%, -50%) scale(${iScale})`,
                opacity: iOpacity,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 8,
                zIndex: 2,
              }}
            >
              <div
                style={{
                  width: 96,
                  height: 96,
                  borderRadius: 24,
                  background: "rgba(0,0,0,0.85)",
                  border: `2px solid ${highlightColor}66`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 52,
                  boxShadow: `0 0 30px ${highlightColor}33`,
                }}
              >
                {item.icon}
              </div>
              <div
                style={{
                  fontFamily,
                  fontSize: 26,
                  fontWeight: 700,
                  color: highlightColor,
                  textShadow: `0 0 12px ${highlightColor}44, 0 2px 4px rgba(0,0,0,0.9)`,
                }}
              >
                {item.label}
              </div>
            </div>
          );
        })}
      </div>

      {/* Main text — below image, not overlapping */}
      <div
        style={{
          marginTop: 40,
          display: "flex",
          justifyContent: "center",
          opacity: mainOpacity,
          transform: `scale(${mainScale})`,
        }}
      >
        <div
          style={{
            fontFamily,
            fontSize: 72,
            fontWeight: 900,
            textAlign: "center",
            lineHeight: 1.3,
            textShadow: `0 0 40px ${highlightColor}44, 0 4px 12px rgba(0,0,0,0.7)`,
          }}
        >
          <span style={{ color: "#ffffff" }}>{parts[0]}</span>
          <span
            style={{
              color: highlightColor,
              textShadow: `0 0 30px ${highlightColor}66`,
            }}
          >
            {highlightWord}
          </span>
          {parts[1] && <span style={{ color: "#ffffff" }}>{parts[1]}</span>}
        </div>
      </div>
    </div>
  );
};
