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
const ACCENT = "#34d399";

interface SatisficingSceneProps {
  visualData: any;
  accentColor: string;
}

export const SatisficingScene: React.FC<SatisficingSceneProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Left: Simon
  const photoProg = spring({ frame: frame - 10, fps, config: { damping: 14, stiffness: 60, mass: 1 } });
  const bubbleProg = spring({ frame: frame - 50, fps, config: { damping: 10, stiffness: 80, mass: 1 } });

  // Right: word assembly
  const satisfyProg = spring({ frame: frame - 90, fps, config: { damping: 12, stiffness: 60, mass: 1 } });
  const plusProg = spring({ frame: frame - 120, fps, config: { damping: 10, stiffness: 80, mass: 1 } });
  const sufficeProg = spring({ frame: frame - 150, fps, config: { damping: 12, stiffness: 60, mass: 1 } });
  const mergeProg = spring({ frame: frame - 200, fps, config: { damping: 14, stiffness: 50, mass: 1 } });
  const boxProg = spring({ frame: frame - 240, fps, config: { damping: 14, stiffness: 50, mass: 1 } });

  // Merge: parts fade out, combined word fades in
  const partsOpacity = interpolate(mergeProg, [0, 1], [1, 0]);
  const mergedOpacity = interpolate(mergeProg, [0, 1], [0, 1]);
  const mergedScale = interpolate(mergeProg, [0, 1], [0.8, 1]);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        gap: 60,
        padding: "0 60px",
      }}
    >
      {/* LEFT: 사이먼 */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 20,
          opacity: photoProg,
          transform: `translateX(${interpolate(photoProg, [0, 1], [-40, 0])}px)`,
          flexShrink: 0,
          width: 460,
        }}
      >
        {/* Photo + info */}
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div
            style={{
              width: 180,
              height: 180,
              borderRadius: "50%",
              overflow: "hidden",
              border: `3px solid ${GOLD}88`,
              boxShadow: `0 0 30px ${GOLD}22`,
              flexShrink: 0,
            }}
          >
            <img
              src={staticFile("사이먼.jpg")}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <div style={{ fontFamily, fontSize: 34, fontWeight: 800, color: "#fff" }}>
              허버트 사이먼
            </div>
            <div style={{ fontFamily, fontSize: 20, fontWeight: 600, color: `${GOLD}cc` }}>
              노벨 경제학상 수상자
            </div>
          </div>
        </div>

        {/* Speech bubble */}
        <div
          style={{
            opacity: bubbleProg,
            transform: `scale(${interpolate(bubbleProg, [0, 1], [0.7, 1])})`,
            transformOrigin: "top center",
            position: "relative",
            marginTop: 8,
          }}
        >
          <div
            style={{
              position: "absolute",
              top: -12,
              left: 55,
              width: 0,
              height: 0,
              borderLeft: "14px solid transparent",
              borderRight: "14px solid transparent",
              borderBottom: "14px solid rgba(255,255,255,0.1)",
            }}
          />
          <div
            style={{
              background: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(255,255,255,0.15)",
              borderRadius: 20,
              padding: "24px 30px",
              maxWidth: 420,
            }}
          >
            <div
              style={{
                fontFamily,
                fontSize: 22,
                fontWeight: 500,
                color: "rgba(255,255,255,0.8)",
                lineHeight: 1.7,
              }}
            >
              "베스트를 찾지 말고,
              <br />
              <span style={{ color: ACCENT, fontWeight: 700 }}>
                충분히 괜찮은 기준선
              </span>
              을 설정하라"
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT: Satisficing 합성 */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 30,
          flex: 1,
        }}
      >
        {/* Word assembly area */}
        <div
          style={{
            position: "relative",
            height: 120,
            width: 600,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {/* Parts: Satisfy + Suffice (fade out on merge) */}
          <div
            style={{
              position: "absolute",
              display: "flex",
              alignItems: "center",
              gap: 20,
              opacity: partsOpacity,
            }}
          >
            {/* Satisfy */}
            <div
              style={{
                fontFamily,
                fontSize: 64,
                fontWeight: 800,
                color: ACCENT,
                opacity: satisfyProg,
                transform: `translateX(${interpolate(satisfyProg, [0, 1], [-60, 0])}px)`,
              }}
            >
              Satisfy
            </div>

            {/* + */}
            <div
              style={{
                fontFamily,
                fontSize: 52,
                fontWeight: 900,
                color: "rgba(255,255,255,0.5)",
                opacity: plusProg,
                transform: `scale(${interpolate(plusProg, [0, 1], [0.3, 1])})`,
              }}
            >
              +
            </div>

            {/* Suffice */}
            <div
              style={{
                fontFamily,
                fontSize: 64,
                fontWeight: 800,
                color: ACCENT,
                opacity: sufficeProg,
                transform: `translateX(${interpolate(sufficeProg, [0, 1], [60, 0])}px)`,
              }}
            >
              Suffice
            </div>
          </div>

          {/* Merged: Satisficing */}
          <div
            style={{
              position: "absolute",
              opacity: mergedOpacity,
              transform: `scale(${mergedScale})`,
            }}
          >
            <div
              style={{
                fontFamily,
                fontSize: 86,
                fontWeight: 900,
                background: `linear-gradient(135deg, #ffffff, ${ACCENT})`,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                filter: `drop-shadow(0 0 30px ${ACCENT}44)`,
              } as any}
            >
              Satisficing
            </div>
          </div>
        </div>

        {/* Definition box */}
        <div
          style={{
            opacity: boxProg,
            transform: `translateY(${interpolate(boxProg, [0, 1], [20, 0])}px)`,
            background: "rgba(255,255,255,0.04)",
            border: `1px solid ${ACCENT}30`,
            borderRadius: 20,
            padding: "28px 48px",
            maxWidth: 560,
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 0,
              left: "10%",
              width: "80%",
              height: 2,
              background: `linear-gradient(90deg, transparent, ${ACCENT}66, transparent)`,
            }}
          />
          <div
            style={{
              fontFamily,
              fontSize: 28,
              fontWeight: 500,
              color: "rgba(255,255,255,0.85)",
              lineHeight: 1.8,
              textAlign: "center",
            }}
          >
            베스트를 찾지 말고
            <br />
            충분히 괜찮은 기준선을 설정하라
          </div>
        </div>
      </div>
    </div>
  );
};
