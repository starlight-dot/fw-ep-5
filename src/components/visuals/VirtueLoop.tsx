import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

const GOLD = "#e8b84a";

const CARDS = [
  { emoji: "🎯", title: "좁힌 레인지", sub: "상황 감소" },
  { emoji: "🧠", title: "깊은 집중", sub: "한 판에 몰입" },
  { emoji: "📈", title: "판단 질↑", sub: "정확도" },
  { emoji: "💰", title: "덜 잃음", sub: "손실 최소화" },
];

const R = 280;
const POSITIONS = [
  { x: 0, y: -R },
  { x: R, y: 0 },
  { x: 0, y: R },
  { x: -R, y: 0 },
];

const ANGLES = [0, 90, 180, 270];

interface VirtueLoopProps {
  visualData: any;
  accentColor: string;
}

export const VirtueLoop: React.FC<VirtueLoopProps> = ({ accentColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardProgs = CARDS.map((_, i) =>
    spring({ frame: frame - (20 + i * 30), fps, config: { damping: 12, stiffness: 60, mass: 1 } }),
  );

  // Arrow fade-in: each segment fades in after its card
  const arrowProgs = CARDS.map((_, i) =>
    spring({ frame: frame - (40 + i * 30), fps, config: { damping: 14, stiffness: 50, mass: 1 } }),
  );

  const centerProg = spring({
    frame: frame - (20 + CARDS.length * 30 + 20),
    fps,
    config: { damping: 10, stiffness: 60, mass: 1 },
  });

  const rotateAngle = frame * 0.6;

  const CX = 550;
  const CY = 350;
  const ARC_R = R + 30;

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        position: "relative",
      }}
    >
      {/* SVG circular arrows — fade in per segment */}
      <svg
        width="1100"
        height="700"
        viewBox="0 0 1100 700"
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          pointerEvents: "none",
        }}
      >
        <defs>
          <marker
            id="arrowhead"
            markerWidth="12"
            markerHeight="9"
            refX="11"
            refY="4.5"
            orient="auto"
          >
            <polygon points="0 0, 12 4.5, 0 9" fill={GOLD} />
          </marker>
        </defs>

        {CARDS.map((_, i) => {
          const fromDeg = ANGLES[i];
          const toDeg = ANGLES[(i + 1) % CARDS.length];
          const adjustedTo = toDeg <= fromDeg ? toDeg + 360 : toDeg;
          const p = arrowProgs[i];

          const fromRad = ((fromDeg - 90 + 28) * Math.PI) / 180;
          const toRad = ((adjustedTo - 90 - 28) * Math.PI) / 180;

          const x1 = CX + ARC_R * Math.cos(fromRad);
          const y1 = CY + ARC_R * Math.sin(fromRad);
          const x2 = CX + ARC_R * Math.cos(toRad);
          const y2 = CY + ARC_R * Math.sin(toRad);

          const d = `M ${x1} ${y1} A ${ARC_R} ${ARC_R} 0 0 1 ${x2} ${y2}`;

          return (
            <path
              key={i}
              d={d}
              fill="none"
              stroke={GOLD}
              strokeWidth="3.5"
              strokeLinecap="round"
              markerEnd="url(#arrowhead)"
              opacity={interpolate(p, [0, 1], [0, 0.8])}
              style={{ filter: `drop-shadow(0 0 6px ${GOLD}44)` }}
            />
          );
        })}
      </svg>

      {/* Cards + center */}
      <div
        style={{
          position: "relative",
          width: 900,
          height: 700,
        }}
      >
        {/* Rotating glow ring */}
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            width: R * 2 + 40,
            height: R * 2 + 40,
            borderRadius: "50%",
            transform: `translate(-50%, -50%) rotate(${rotateAngle}deg)`,
            border: `2px solid ${GOLD}18`,
            boxShadow: `0 0 50px ${GOLD}0a`,
          }}
        />

        {/* Center text */}
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: `translate(-50%, -50%) scale(${interpolate(centerProg, [0, 1], [0.5, 1])})`,
            opacity: centerProg,
          }}
        >
          <div
            style={{
              fontFamily,
              fontSize: 72,
              fontWeight: 900,
              color: GOLD,
              textShadow: `0 0 40px ${GOLD}88, 0 0 80px ${GOLD}44`,
              textAlign: "center",
            }}
          >
            선순환
          </div>
        </div>

        {/* Cards */}
        {CARDS.map((card, i) => {
          const pos = POSITIONS[i];
          const p = cardProgs[i];

          return (
            <div
              key={i}
              style={{
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: `translate(calc(-50% + ${pos.x}px), calc(-50% + ${pos.y}px)) scale(${interpolate(p, [0, 1], [0.5, 1])})`,
                opacity: p,
              }}
            >
              <div
                style={{
                  width: 240,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 10,
                  padding: "28px 20px",
                  borderRadius: 24,
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.12)",
                  backdropFilter: "blur(12px)",
                  boxShadow: `0 0 30px ${accentColor}12`,
                }}
              >
                <div style={{ fontSize: 56, lineHeight: 1 }}>{card.emoji}</div>
                <div
                  style={{
                    fontFamily,
                    fontSize: 28,
                    fontWeight: 800,
                    color: "#fff",
                    textAlign: "center",
                  }}
                >
                  {card.title}
                </div>
                <div
                  style={{
                    fontFamily,
                    fontSize: 20,
                    fontWeight: 500,
                    color: "rgba(255,255,255,0.5)",
                    textAlign: "center",
                  }}
                >
                  {card.sub}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
