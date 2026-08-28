import React from "react";
import {
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

interface PersonData {
  image: string;
  name: string;
  cropPosition?: string;
  cropScale?: number;
  color?: string;
  items: { label: string; value: number }[];
}

interface PortraitCompareProps {
  visualData: {
    left: PersonData;
    right: PersonData;
    winner?: "left" | "right";
    winFrame?: number;
    winLabel?: string;
  };
  accentColor: string;
}

function Portrait({
  person,
  side,
  frame,
  fps,
  accentColor,
}: {
  person: PersonData;
  side: "left" | "right";
  frame: number;
  fps: number;
  accentColor: string;
}) {
  const delay = side === "left" ? 5 : 12;

  const appear = spring({
    frame: frame - delay,
    fps,
    config: { damping: 12, stiffness: 80, mass: 1 },
  });

  const slideX = interpolate(appear, [0, 1], [side === "left" ? -60 : 60, 0]);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 16,
        opacity: appear,
        transform: `translateX(${slideX}px)`,
        width: "45%",
      }}
    >
      <div
        style={{
          width: 280,
          height: 280,
          borderRadius: "50%",
          overflow: "hidden",
          border: `4px solid ${accentColor}`,
          boxShadow: `0 0 30px ${accentColor}44`,
        }}
      >
        <img
          src={staticFile(person.image)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: person.cropPosition || "center top",
            transform: `scale(${person.cropScale || 1})`,
            transformOrigin: "center top",
            display: "block",
          }}
        />
      </div>

      <div
        style={{
          fontFamily,
          fontSize: 32,
          fontWeight: 700,
          color: "#ffffff",
          textAlign: "center",
        }}
      >
        {person.name}
      </div>

      <div style={{ width: "80%", display: "flex", flexDirection: "column", gap: 14, marginTop: 8 }}>
        {person.items.map((item, i) => {
          const barDelay = delay + 15 + i * 5;
          const barProgress = spring({
            frame: frame - barDelay,
            fps,
            config: { damping: 15, stiffness: 100, mass: 0.8 },
          });

          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div
                style={{
                  fontFamily,
                  fontSize: 24,
                  color: "#ffffff99",
                  width: 60,
                  textAlign: "right",
                }}
              >
                {item.label}
              </div>
              <div
                style={{
                  flex: 1,
                  height: 26,
                  backgroundColor: "#ffffff15",
                  borderRadius: 13,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${item.value * barProgress}%`,
                    height: "100%",
                    backgroundColor: accentColor,
                    borderRadius: 13,
                    opacity: 0.8,
                  }}
                />
              </div>
              <div
                style={{
                  fontFamily,
                  fontSize: 22,
                  fontWeight: 600,
                  color: accentColor,
                  width: 30,
                }}
              >
                {Math.round(item.value * barProgress)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export const PortraitCompare: React.FC<PortraitCompareProps> = ({
  visualData,
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const vsAppear = spring({
    frame: frame - 20,
    fps,
    config: { damping: 8, stiffness: 100, mass: 1.2 },
  });

  const winTrigger = visualData.winFrame ?? Math.round(fps * 17);
  const winner = visualData.winner;

  const winSlam = spring({
    frame: frame - winTrigger,
    fps,
    config: { damping: 8, stiffness: 200, mass: 1.5 },
  });

  const winScale = interpolate(winSlam, [0, 1], [5, 1]);
  const winOpacity = interpolate(winSlam, [0, 0.3, 1], [0, 1, 1]);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 40,
        position: "relative",
      }}
    >
      <Portrait
        person={visualData.left}
        side="left"
        frame={frame}
        fps={fps}
        accentColor={visualData.left.color || accentColor}
      />

      <div
        style={{
          fontFamily,
          fontSize: 48,
          fontWeight: 800,
          color: "#ffffff",
          opacity: vsAppear,
          transform: `scale(${vsAppear})`,
          textShadow: `0 0 20px ${accentColor}88`,
        }}
      >
        VS
      </div>

      <Portrait
        person={visualData.right}
        side="right"
        frame={frame}
        fps={fps}
        accentColor={visualData.right.color || "#60a5fa"}
      />

      {winner && (() => {
        const winnerPerson = winner === "left" ? visualData.left : visualData.right;
        const winColor = winnerPerson.color || "#facc15";
        return (
          <div
            style={{
              position: "absolute",
              left: winner === "left" ? "12%" : "62%",
              top: "8%",
              transform: `scale(${winScale}) rotate(-12deg)`,
              opacity: winOpacity,
              fontFamily,
              fontSize: 80,
              fontWeight: 900,
              color: winColor,
              textShadow:
                `0 0 30px ${winColor}88, 0 4px 8px rgba(0,0,0,0.5), 0 0 60px ${winColor}44`,
              letterSpacing: "0.05em",
              pointerEvents: "none" as const,
            }}
          >
            {visualData.winLabel || "WIN!"}
          </div>
        );
      })()}
    </div>
  );
};
