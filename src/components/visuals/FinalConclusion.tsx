import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
  staticFile,
} from "remotion";
import { fontFamily } from "../../Root";

const GOLD = "#e8b84a";
const RED = "#ef4444";

interface FinalConclusionProps {
  visualData: any;
  accentColor: string;
}

export const FinalConclusion: React.FC<FinalConclusionProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const leftProg = spring({ frame: frame - 10, fps, config: { damping: 12, stiffness: 60, mass: 1 } });
  const rightProg = spring({ frame: frame - 40, fps, config: { damping: 12, stiffness: 60, mass: 1 } });
  const leftX = spring({ frame: frame - 80, fps, config: { damping: 8, stiffness: 100, mass: 0.8 } });
  const rightX = spring({ frame: frame - 100, fps, config: { damping: 8, stiffness: 100, mass: 0.8 } });
  const goldProg = spring({ frame: frame - 140, fps, config: { damping: 14, stiffness: 50, mass: 1 } });
  const labelProg = spring({ frame: frame - 170, fps, config: { damping: 12, stiffness: 60, mass: 1 } });

  // Pulse
  const PULSE_START = 200;
  const pulsePhase = Math.max(0, frame - PULSE_START);
  const pulseActive = pulsePhase < 3 * 20;
  const pulseIntensity = pulseActive
    ? Math.sin(((pulsePhase % 20) / 20) * Math.PI)
    : 0;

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
      {/* Full-width row */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          width: "75%",
          position: "relative",
        }}
      >
        {/* LEFT: 72o */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 14,
            opacity: leftProg,
            transform: `translateX(${interpolate(leftProg, [0, 1], [-40, 0])}px)`,
            position: "relative",
            zIndex: 2,
          }}
        >
          <div
            style={{
              width: 200,
              height: 200,
              borderRadius: "50%",
              overflow: "hidden",
              border: "2px solid rgba(255,255,255,0.15)",
            }}
          >
            <img
              src={staticFile("72o.webp")}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </div>
          <div style={{ fontFamily, fontSize: 34, fontWeight: 800, color: "rgba(255,255,255,0.7)" }}>
            아무 패나 참여
          </div>
        </div>

        {/* CENTER: Full-width bar + teal highlight + box */}
        <div
          style={{
            position: "absolute",
            left: 120,
            right: 120,
            top: "50%",
            transform: "translateY(-50%)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            zIndex: 1,
          }}
        >
          {/* Box floating above teal zone */}
          <div
            style={{
              opacity: labelProg,
              transform: `scale(${interpolate(labelProg, [0, 1], [0.7, 1])})`,
              background: "rgba(45, 212, 191, 0.12)",
              border: "3px solid rgba(45, 212, 191, 0.6)",
              borderRadius: 20,
              padding: "24px 44px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              boxShadow: "0 0 30px rgba(45, 212, 191, 0.2)",
              marginBottom: 20,
            }}
          >
            <div
              style={{
                fontFamily,
                fontSize: 30,
                fontWeight: 800,
                color: "rgba(45, 212, 191, 0.95)",
              }}
            >
              Satisficing + Optimal Stopping
            </div>
          </div>

          {/* Full-width bar: dark gray + teal center 25% */}
          <div
            style={{
              width: "100%",
              height: 20,
              borderRadius: 10,
              background: "rgba(255,255,255,0.08)",
              position: "relative",
              overflow: "hidden",
              opacity: goldProg,
            }}
          >
            {/* Teal center highlight — 25% width, centered */}
            <div
              style={{
                position: "absolute",
                left: "37.5%",
                width: "25%",
                height: "100%",
                borderRadius: 10,
                background: "rgba(45, 212, 191, 1)",
                boxShadow: pulseActive
                  ? `0 0 ${20 + pulseIntensity * 40}px rgba(45,212,191,1),
                     0 0 ${40 + pulseIntensity * 60}px rgba(45,212,191,0.5)`
                  : "0 0 12px rgba(45,212,191,0.5), 0 0 24px rgba(45,212,191,0.25)",
              }}
            />
          </div>

          {/* "정답 구간" below teal zone */}
          <div
            style={{
              fontFamily,
              fontSize: 32,
              fontWeight: 800,
              color: "rgba(45, 212, 191, 0.95)",
              opacity: labelProg,
              marginTop: 12,
              textShadow: "0 0 16px rgba(45, 212, 191, 0.4)",
            }}
          >
            정답 구간
          </div>
        </div>

        {/* RIGHT: AA */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 14,
            opacity: rightProg,
            transform: `translateX(${interpolate(rightProg, [0, 1], [40, 0])}px)`,
            position: "relative",
            zIndex: 2,
          }}
        >
          <div
            style={{
              width: 200,
              height: 200,
              borderRadius: "50%",
              overflow: "hidden",
              border: "2px solid rgba(255,255,255,0.15)",
            }}
          >
            <img
              src={staticFile("에어라인.jpg")}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </div>
          <div style={{ fontFamily, fontSize: 34, fontWeight: 800, color: "rgba(255,255,255,0.7)" }}>
            최고의 패만 기다림
          </div>
        </div>
      </div>
    </div>
  );
};

function HanddrawnX({
  progress,
  width,
  height,
  top,
  left,
}: {
  progress: number;
  width: number;
  height: number;
  top: number;
  left: number;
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
        top,
        left,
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
