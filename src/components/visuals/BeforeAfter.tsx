import React from "react";
import {
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../Root";

interface BeforeAfterProps {
  visualData: {
    before: { label: string; items: string[]; icon?: string };
    after: { label: string; items: string[]; icon?: string };
    afterStartFrame?: number;
    minimal?: boolean;
    bottomText?: string;
    bottomTextFrame?: number;
    beforeFlashFrame?: number;
    afterFlashFrame?: number;
  };
  accentColor: string;
}

const getFlashIntensity = (
  frame: number,
  startFrame: number | undefined,
  fps: number
): number => {
  if (startFrame === undefined) return 0;
  for (let i = 0; i < 3; i++) {
    const flashStart = startFrame + i * fps;
    const elapsed = frame - flashStart;
    const duration = fps * 0.4;
    if (elapsed >= 0 && elapsed < duration) {
      return Math.sin((elapsed / duration) * Math.PI);
    }
  }
  return 0;
};

export const BeforeAfter: React.FC<BeforeAfterProps> = ({
  visualData,
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isMinimal = visualData.minimal === true;
  const afterStart = visualData.afterStartFrame ?? 25;
  const hasDelayedAfter = (visualData.afterStartFrame ?? 0) > 50;

  // Before panel entrance
  const beforeProgress = spring({
    frame: frame - 5,
    fps,
    config: { damping: 15, stiffness: 100, mass: 1 },
  });
  const beforeEntrance = interpolate(beforeProgress, [0, 1], [0, 1]);

  // Slide transition: before panel moves from center to left
  const slideProgress = hasDelayedAfter
    ? spring({
        frame: frame - afterStart,
        fps,
        config: { damping: 18, stiffness: 80, mass: 1 },
      })
    : 1;

  // After panel entrance (from right)
  const afterProgress = spring({
    frame: frame - afterStart,
    fps,
    config: { damping: 15, stiffness: 100, mass: 1 },
  });
  const afterX = interpolate(afterProgress, [0, 1], [80, 0]);
  const afterOpacity = interpolate(afterProgress, [0, 1], [0, 1]);

  // Gap between panels animates in
  const gap = interpolate(slideProgress, [0, 1], [0, 24]);

  const renderPanel = (
    data: { label: string; items: string[]; icon?: string },
    color: string,
    opacity: number,
    itemBaseDelay: number,
    extraStyle?: React.CSSProperties
  ) => (
    <div
      style={{
        flex: 1,
        maxWidth: hasDelayedAfter ? undefined : undefined,
        padding: "28px 24px",
        borderRadius: 20,
        backgroundColor: `${color}12`,
        border: `2px solid ${color}40`,
        opacity,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 16,
        ...extraStyle,
      }}
    >
      {data.icon && (
        <Img
          src={staticFile(data.icon)}
          style={{ width: 120, height: 120, objectFit: "contain", marginBottom: 4 }}
        />
      )}
      <div
        style={{
          fontFamily,
          fontSize: 34,
          fontWeight: 800,
          color,
          textAlign: "center",
          marginBottom: 8,
        }}
      >
        {data.label}
      </div>
      {data.items.map((item, i) => {
        const itemProgress = spring({
          frame: frame - (itemBaseDelay + i * 16),
          fps,
          config: { damping: 15, stiffness: 100, mass: 0.8 },
        });
        const itemY = interpolate(itemProgress, [0, 1], [15, 0]);
        const itemOpacity = interpolate(itemProgress, [0, 1], [0, 1]);

        return (
          <div
            key={i}
            style={{
              fontFamily,
              fontSize: 28,
              fontWeight: 500,
              color: "rgba(255,255,255,0.85)",
              padding: "12px 16px",
              borderRadius: 10,
              backgroundColor: `${color}10`,
              transform: `translateY(${itemY}px)`,
              opacity: itemOpacity,
              textAlign: "center",
            }}
          >
            {item}
          </div>
        );
      })}
    </div>
  );

  if (isMinimal) {
    const topProgress = spring({
      frame: frame - 5,
      fps,
      config: { damping: 12, stiffness: 80, mass: 1 },
    });
    const topOpacity = interpolate(topProgress, [0, 1], [0, 1]);
    const topX = interpolate(topProgress, [0, 1], [-60, 0]);

    const bottomProgress = spring({
      frame: frame - 82,
      fps,
      config: { damping: 12, stiffness: 80, mass: 1 },
    });
    const bottomOpacity = interpolate(bottomProgress, [0, 1], [0, 1]);
    const bottomX = interpolate(bottomProgress, [0, 1], [-60, 0]);

    const renderMinimalRow = (
      data: { label: string; icon?: string; items: string[] },
      opacity: number,
      translateX: number,
      color: string,
    ) => (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 40,
          opacity,
          transform: `translateX(${translateX}px)`,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
          {data.icon && (
            <Img
              src={staticFile(data.icon)}
              style={{ width: 240, height: 240, objectFit: "contain" }}
            />
          )}
          {data.items[0] && (
            <div
              style={{
                fontFamily,
                fontSize: 32,
                fontWeight: 600,
                color: "rgba(255,255,255,0.6)",
                textAlign: "center",
              }}
            >
              {data.items[0]}
            </div>
          )}
        </div>
        <div
          style={{
            fontFamily,
            fontSize: 72,
            fontWeight: 800,
            color: "rgba(255,255,255,0.6)",
          }}
        >
          →
        </div>
        <div
          style={{
            fontFamily,
            fontSize: 72,
            fontWeight: 800,
            color,
            textAlign: "center",
          }}
        >
          {data.label}
        </div>
      </div>
    );

    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          width: "100%",
          height: "100%",
          gap: 80,
          padding: "20px 60px",
        }}
      >
        {renderMinimalRow(visualData.before, topOpacity, topX, "#f59e0b")}
        {renderMinimalRow(visualData.after, bottomOpacity, bottomX, "#818cf8")}
        {(() => {
          const btFrame = visualData.bottomTextFrame ?? 82;
          const bottomTextProgress = spring({
            frame: frame - btFrame,
            fps,
            config: { damping: 12, stiffness: 80, mass: 1 },
          });
          const bottomTextOpacity = interpolate(bottomTextProgress, [0, 1], [0, 1]);
          const bottomTextY = interpolate(bottomTextProgress, [0, 1], [20, 0]);
          return (
            <div
              style={{
                fontFamily,
                fontSize: 56,
                fontWeight: 800,
                color: "#ef4444",
                opacity: bottomTextOpacity,
                transform: `translateY(${bottomTextY}px)`,
                textAlign: "center",
              }}
            >
              정답은?
            </div>
          );
        })()}
      </div>
    );
  }

  if (hasDelayedAfter) {
    const btFrame = visualData.bottomTextFrame ?? 100;
    const btProgress = spring({
      frame: frame - btFrame,
      fps,
      config: { damping: 14, stiffness: 80, mass: 1 },
    });
    const btOpacity = interpolate(btProgress, [0, 1], [0, 1]);
    const btY = interpolate(btProgress, [0, 1], [20, 0]);

    return (
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "100%",
            height: "100%",
            padding: "20px 80px",
            gap: 40,
          }}
        >
          <div
            style={{
              width: "38%",
              display: "flex",
              opacity: beforeEntrance,
              transform: `scale(${interpolate(beforeEntrance, [0, 1], [0.9, 1])})`,
            }}
          >
            {renderPanel(visualData.before, "#94a3b8", 1, 15)}
          </div>

          <div
            style={{
              width: "38%",
              display: "flex",
              opacity: afterOpacity,
              transform: `translateX(${afterX}px)`,
            }}
          >
            {renderPanel(visualData.after, "#ef4444", 1, afterStart + 10)}
          </div>
        </div>

        {visualData.bottomText && (
          <div
            style={{
              position: "absolute",
              bottom: 30,
              left: 0,
              right: 0,
              fontFamily,
              fontSize: 52,
              fontWeight: 700,
              color: "#34d399",
              textAlign: "center",
              opacity: btOpacity,
              transform: `translateY(${btY}px)`,
            }}
          >
            {visualData.bottomText}
          </div>
        )}
      </div>
    );
  }

  // Flash mode: both panels visible from start, flash at specified frames
  const hasFlash =
    visualData.beforeFlashFrame !== undefined ||
    visualData.afterFlashFrame !== undefined;

  if (hasFlash) {
    const beforeFlash = getFlashIntensity(frame, visualData.beforeFlashFrame, fps);
    const afterFlash = getFlashIntensity(frame, visualData.afterFlashFrame, fps);

    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: "100%",
          height: "100%",
          gap: 40,
          padding: "20px 80px",
        }}
      >
        <div
          style={{
            width: "38%",
            borderRadius: 20,
            boxShadow:
              beforeFlash > 0
                ? `0 0 ${40 * beforeFlash}px ${20 * beforeFlash}px rgba(148, 163, 184, ${0.7 * beforeFlash})`
                : "none",
            transform: `scale(${1 + beforeFlash * 0.05})`,
          }}
        >
          {renderPanel(visualData.before, "#94a3b8", 1, -100)}
        </div>
        <div
          style={{
            width: "38%",
            borderRadius: 20,
            boxShadow:
              afterFlash > 0
                ? `0 0 ${40 * afterFlash}px ${20 * afterFlash}px rgba(239, 68, 68, ${0.7 * afterFlash})`
                : "none",
            transform: `scale(${1 + afterFlash * 0.05})`,
          }}
        >
          {renderPanel(visualData.after, "#ef4444", 1, -100)}
        </div>
      </div>
    );
  }

  // Default: both panels side by side
  const beforeX = interpolate(beforeProgress, [0, 1], [-60, 0]);
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        gap: 24,
        padding: "20px 30px",
      }}
    >
      {renderPanel(visualData.before, "#94a3b8", beforeEntrance, 15, {
        transform: `translateX(${beforeX}px)`,
      })}
      {renderPanel(visualData.after, "#ef4444", afterOpacity, afterStart + 10, {
        transform: `translateX(${afterX}px)`,
      })}
    </div>
  );
};
