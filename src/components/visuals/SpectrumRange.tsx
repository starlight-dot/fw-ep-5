import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
  staticFile,
} from "remotion";
import { fontFamily } from "../../Root";

const GOLD = "#f5c842";
const RED = "#ef4444";
const BAR_W = 1000;
const BAR_H = 28;
const GOLD_START = 0.35;
const GOLD_END = 0.65;
const ICON_SIZE = 130;

// Gold → bright white-gold interpolation for pulse
function interpolateColor(t: number): string {
  const r = Math.round(245 + t * 10);
  const g = Math.round(200 + t * 55);
  const b = Math.round(66 + t * 170);
  return `rgb(${r}, ${g}, ${b})`;
}

interface SpectrumRangeProps {
  visualData: any;
  accentColor: string;
}

export const SpectrumRange: React.FC<SpectrumRangeProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Bar draw
  const barProg = interpolate(frame, [10, 50], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Left icons
  const lI1 = spring({ frame: frame - 25, fps, config: { damping: 12, stiffness: 80, mass: 1 } });
  const lI2 = spring({ frame: frame - 38, fps, config: { damping: 12, stiffness: 80, mass: 1 } });

  // Right icons
  const rI1 = spring({ frame: frame - 50, fps, config: { damping: 12, stiffness: 80, mass: 1 } });
  const rI2 = spring({ frame: frame - 63, fps, config: { damping: 12, stiffness: 80, mass: 1 } });
  const rI3 = spring({ frame: frame - 76, fps, config: { damping: 12, stiffness: 80, mass: 1 } });
  const rI4 = spring({ frame: frame - 89, fps, config: { damping: 12, stiffness: 80, mass: 1 } });

  // Red X
  const leftXProg = spring({ frame: frame - 160, fps, config: { damping: 8, stiffness: 100, mass: 0.8 } });
  const rightXProg = spring({ frame: frame - 175, fps, config: { damping: 8, stiffness: 100, mass: 0.8 } });

  // Label — after X marks
  const labelProg = spring({ frame: frame - 200, fps, config: { damping: 14, stiffness: 60, mass: 1 } });

  // Gold pulse — 3 clear flashes AFTER everything else
  const PULSE_START = 220;
  const PULSE_DUR = 20;
  const pulsePhase = Math.max(0, frame - PULSE_START);
  const pulseTotal = 3 * PULSE_DUR;
  const pulseActive = pulsePhase < pulseTotal;
  // Sharp triangle wave for clear on/off flash
  const cyclePos = (pulsePhase % PULSE_DUR) / PULSE_DUR;
  const pulseIntensity = pulseActive
    ? Math.sin(cyclePos * Math.PI)
    : 0;

  const goldLeftPx = BAR_W * GOLD_START;
  const goldWidthPx = BAR_W * (GOLD_END - GOLD_START);

  // Float offsets
  const float = (speed: number, phase: number) =>
    Math.sin(frame * speed + phase) * 8;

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
      {/* "정답 구간" label */}
      <div style={{ width: BAR_W, position: "relative", height: 64, marginBottom: 10 }}>
        <div
          style={{
            position: "absolute",
            left: goldLeftPx,
            width: goldWidthPx,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            opacity: labelProg,
            transform: `translateY(${interpolate(labelProg, [0, 1], [12, 0])}px)`,
          }}
        >
          <div
            style={{
              fontFamily,
              fontSize: 38,
              fontWeight: 900,
              color: GOLD,
              textShadow: `0 0 30px ${GOLD}88, 0 0 60px ${GOLD}44`,
            }}
          >
            정답 구간
          </div>
          <div style={{ width: 2, height: 16, background: `${GOLD}aa`, marginTop: 4 }} />
        </div>
      </div>

      {/* Spectrum bar */}
      <div
        style={{
          width: BAR_W,
          height: BAR_H + pulseIntensity * 10,
          borderRadius: (BAR_H + pulseIntensity * 10) / 2,
          background: "rgba(255,255,255,0.06)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: `${barProg * 100}%`,
            height: "100%",
            borderRadius: (BAR_H + pulseIntensity * 10) / 2,
            background: pulseActive && pulseIntensity > 0.2
              ? `linear-gradient(90deg,
                  ${RED}55 0%, ${RED}22 18%, rgba(255,255,255,0.06) 28%,
                  ${interpolateColor(pulseIntensity)} ${GOLD_START * 100}%,
                  ${interpolateColor(pulseIntensity)} ${GOLD_END * 100}%,
                  rgba(255,255,255,0.06) 72%, ${RED}22 82%, ${RED}55 100%
                )`
              : `linear-gradient(90deg,
                  ${RED}55 0%, ${RED}22 18%, rgba(255,255,255,0.06) 28%,
                  ${GOLD} ${GOLD_START * 100}%, ${GOLD} ${GOLD_END * 100}%,
                  rgba(255,255,255,0.06) 72%, ${RED}22 82%, ${RED}55 100%
                )`,
          }}
        />
        {/* Gold glow + pulse overlay */}
        <div
          style={{
            position: "absolute",
            top: -10 - pulseIntensity * 6,
            left: goldLeftPx - 6,
            width: goldWidthPx + 12,
            height: BAR_H + 20 + pulseIntensity * 12,
            borderRadius: BAR_H + 10,
            boxShadow: pulseActive
              ? `0 0 ${30 + pulseIntensity * 60}px ${GOLD},
                 0 0 ${50 + pulseIntensity * 80}px ${GOLD}cc,
                 0 0 ${80 + pulseIntensity * 100}px ${GOLD}66,
                 0 0 ${120 + pulseIntensity * 60}px ${GOLD}33`
              : `0 0 14px ${GOLD}66, 0 0 28px ${GOLD}33`,
            opacity: barProg,
            background: pulseActive && pulseIntensity > 0.2
              ? `rgba(255, 255, 240, ${pulseIntensity * 0.5})`
              : "transparent",
            pointerEvents: "none",
          }}
        />
      </div>

      {/* Icons area — same width as bar, groups pinned to edges */}
      <div style={{ width: BAR_W, position: "relative", height: 320, marginTop: 20 }}>
        {/* === LEFT GROUP === */}
        <div style={{ position: "absolute", left: -60, top: 0, width: 300, height: 300 }}>
          {/* 모솔 */}
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 10,
              transform: `translateY(${float(0.06, 0)}px)`,
            }}
          >
            <FloatingImage progress={lI1} src={staticFile("모쏠.jpg")} label="모솔" size={ICON_SIZE} />
          </div>
          {/* 72o */}
          <div
            style={{
              position: "absolute",
              left: 110,
              top: 70,
              transform: `translateY(${float(0.045, 2.5)}px)`,
            }}
          >
            <FloatingImage progress={lI2} src={staticFile("72o.webp")} label="72o" size={ICON_SIZE} />
          </div>

          {/* X — sized to icon area only */}
          <HanddrawnX progress={leftXProg} width={150} height={140} offsetX={75} offsetY={70} />
        </div>

        {/* === RIGHT GROUP === */}
        <div style={{ position: "absolute", right: -210, top: 0, width: 520, height: 300 }}>
          {/* 장원영 */}
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 5,
              transform: `translateY(${float(0.055, 1)}px)`,
            }}
          >
            <FloatingImage progress={rI1} src={staticFile("장원영.avif")} label="장원영" size={ICON_SIZE} />
          </div>
          {/* 박보검 */}
          <div
            style={{
              position: "absolute",
              left: 120,
              top: 65,
              transform: `translateY(${float(0.04, 3.8)}px)`,
            }}
          >
            <FloatingImage progress={rI2} src={staticFile("박보검.jpg")} label="박보검" size={ICON_SIZE} />
          </div>
          {/* AA */}
          <div
            style={{
              position: "absolute",
              left: 260,
              top: 0,
              transform: `translateY(${float(0.05, 5.2)}px)`,
            }}
          >
            <FloatingImage progress={rI3} src={staticFile("에어라인.jpg")} label="AA" size={ICON_SIZE} />
          </div>
          {/* KK */}
          <div
            style={{
              position: "absolute",
              left: 370,
              top: 60,
              transform: `translateY(${float(0.065, 0.7)}px)`,
            }}
          >
            <FloatingImage progress={rI4} src={staticFile("kk.webp")} label="KK" size={ICON_SIZE} imgScale={1.2} />
          </div>

          {/* X — sized to icon area only */}
          <HanddrawnX progress={rightXProg} width={260} height={140} offsetX={130} offsetY={70} />
        </div>
      </div>
    </div>
  );
};

/* ── Sub-components ── */

function FloatingIcon({
  progress,
  emoji,
  label,
  size,
  fontSize,
}: {
  progress: number;
  emoji: string;
  label: string;
  size: number;
  fontSize: number;
}) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 8,
        opacity: progress,
        transform: `scale(${interpolate(progress, [0, 1], [0.3, 1])})`,
      }}
    >
      <div
        style={{
          width: size,
          height: size,
          borderRadius: "50%",
          background: "rgba(255,255,255,0.08)",
          border: "2px solid rgba(255,255,255,0.18)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize,
        }}
      >
        {emoji}
      </div>
      <div
        style={{
          fontFamily,
          fontSize: 22,
          fontWeight: 800,
          color: "rgba(255,255,255,0.6)",
        }}
      >
        {label}
      </div>
    </div>
  );
}

function FloatingImage({
  progress,
  src,
  label,
  size,
  imgScale,
}: {
  progress: number;
  src: string;
  label: string;
  size: number;
  imgScale?: number;
}) {
  const scale = imgScale || 1;
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 8,
        opacity: progress,
        transform: `scale(${interpolate(progress, [0, 1], [0.3, 1])})`,
      }}
    >
      <div
        style={{
          width: size,
          height: size,
          borderRadius: "50%",
          overflow: "hidden",
          border: "2px solid rgba(255,255,255,0.18)",
        }}
      >
        <img
          src={src}
          style={{ width: `${scale * 100}%`, height: `${scale * 100}%`, objectFit: "cover", transform: `scale(${scale})`, transformOrigin: "center center" }}
        />
      </div>
      <div
        style={{
          fontFamily,
          fontSize: 22,
          fontWeight: 800,
          color: "rgba(255,255,255,0.6)",
        }}
      >
        {label}
      </div>
    </div>
  );
}

function HanddrawnX({
  progress,
  width,
  height,
  offsetX,
  offsetY,
}: {
  progress: number;
  width: number;
  height: number;
  offsetX: number;
  offsetY: number;
}) {
  const w = width;
  const h = height;

  const p1 = `M ${w * 0.05 - 4} ${h * 0.05}
    C ${w * 0.22} ${h * 0.18}, ${w * 0.35} ${h * 0.38}, ${w * 0.5} ${h * 0.5}
    C ${w * 0.65} ${h * 0.62}, ${w * 0.78} ${h * 0.78}, ${w * 0.95 + 4} ${h * 0.95}`;

  const p2 = `M ${w * 0.95 + 4} ${h * 0.05}
    C ${w * 0.78} ${h * 0.2}, ${w * 0.65} ${h * 0.38}, ${w * 0.5} ${h * 0.5}
    C ${w * 0.35} ${h * 0.62}, ${w * 0.22} ${h * 0.78}, ${w * 0.05 - 4} ${h * 0.95}`;

  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      style={{
        position: "absolute",
        left: offsetX,
        top: offsetY,
        pointerEvents: "none",
        opacity: progress,
        transform: `scale(${interpolate(progress, [0, 1], [0.5, 1])})`,
        transformOrigin: "center center",
        filter: `drop-shadow(0 0 6px ${RED}66)`,
      }}
    >
      <path d={p1} fill="none" stroke={RED} strokeWidth="10" strokeLinecap="round" strokeOpacity="0.7" />
      <path d={p1} fill="none" stroke={RED} strokeWidth="5" strokeLinecap="round" strokeOpacity="1" />
      <path d={p2} fill="none" stroke={RED} strokeWidth="9" strokeLinecap="round" strokeOpacity="0.65" />
      <path d={p2} fill="none" stroke={RED} strokeWidth="4" strokeLinecap="round" strokeOpacity="1" />
    </svg>
  );
}
