import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import {
  colors,
  getAccent,
  glowDropShadow,
  glowText,
  motion,
  radius,
  spacing,
  typography,
} from "../../design/tokens";
import { pulse, riseAndScale } from "../../utils/dynamics";
import type { VisualProps } from "./types";

interface FirstMoverData {
  anchoring?: {
    anchor: number;
    compromise: number;
    label: string;
    illusion: string;
    reality: string;
  };
  snsWeapon?: string;
  principle?: string;
}

const TRACK_W = 1400;

export const FirstMoverInfo: React.FC<VisualProps<FirstMoverData>> = ({
  visualData,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const anchoring = visualData?.anchoring;
  const snsWeapon = visualData?.snsWeapon ?? "";
  const principle = visualData?.principle ?? "";

  const trump = getAccent("trump");
  const chip = getAccent("chip");

  // 슬라이더 바 그려짐
  const trackProgress = interpolate(frame, [0, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // anchor (50%) — 큰 임팩트로
  const anchorRise = riseAndScale(frame, 18, fps);
  const anchorGlow = interpolate(frame, [25, 45], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const anchorPulse = pulse(frame, 45, 0.12);

  // target (15%) — 작게
  const targetSpring = spring({
    frame: frame - 35,
    fps,
    config: motion.spring.snappy,
  });
  const targetOpacity = interpolate(frame, [35, 50], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const targetScale = interpolate(targetSpring, [0, 1], [0.6, 1]);

  // 점선 화살표 50→15
  const arrowProgress = interpolate(frame, [50, 65], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 트윗 박스
  const tweetRise = riseAndScale(frame, 70, fps);
  const tweetGlow = interpolate(frame, [78, 95], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const tweetPulse = pulse(frame, 95, 0.1);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        gap: spacing.lg,
        padding: spacing.md,
      }}
    >
      {/* 상단: 앵커링 슬라이더 */}
      <div
        style={{
          flex: "0 0 60%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          gap: spacing.lg,
        }}
      >
        <div
          style={{
            position: "relative",
            width: TRACK_W,
            height: 200,
          }}
        >
          {/* 슬라이더 바 (배경) */}
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 90,
              width: TRACK_W * trackProgress,
              height: 12,
              borderRadius: 6,
              backgroundColor: colors.bg.elevated,
              border: `1px solid ${colors.border.default}`,
            }}
          />

          {/* 0% 라벨 */}
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 130,
              fontSize: typography.size.small,
              color: colors.text.muted,
            }}
          >
            0%
          </div>
          {/* 100% 라벨 */}
          <div
            style={{
              position: "absolute",
              right: 0,
              top: 130,
              fontSize: typography.size.small,
              color: colors.text.muted,
            }}
          >
            100%
          </div>

          {/* TARGET 15% 마커 */}
          <div
            style={{
              position: "absolute",
              left: TRACK_W * 0.15 - 60,
              top: 30,
              opacity: targetOpacity,
              transform: `scale(${targetScale})`,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 4,
            }}
          >
            <div
              style={{
                fontSize: typography.size.caption,
                fontWeight: typography.weight.semibold,
                color: chip.base,
                letterSpacing: typography.letterSpacing.wide,
              }}
            >
              TARGET
            </div>
            <div
              style={{
                fontSize: typography.size.h2,
                fontWeight: typography.weight.extrabold,
                color: chip.base,
              }}
            >
              {anchoring?.compromise ?? 15}%
            </div>
            <div
              style={{
                width: 20,
                height: 20,
                borderRadius: "50%",
                backgroundColor: chip.base,
              }}
            />
          </div>

          {/* ANCHOR 50% 마커 (큰 임팩트) */}
          <div
            style={{
              position: "absolute",
              left: TRACK_W * 0.5 - 80,
              top: 0,
              opacity: anchorRise.opacity,
              transform: `translateY(${anchorRise.y}px) scale(${anchorRise.scale * anchorPulse})`,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 4,
              filter: glowDropShadow("trump", anchorGlow * anchorPulse),
            }}
          >
            <div
              style={{
                fontSize: typography.size.caption,
                fontWeight: typography.weight.extrabold,
                color: trump.base,
                letterSpacing: typography.letterSpacing.wide,
              }}
            >
              ANCHOR
            </div>
            <div
              style={{
                fontSize: typography.size.h1,
                fontWeight: typography.weight.extrabold,
                color: trump.base,
                textShadow: glowText("trump", anchorGlow * anchorPulse),
              }}
            >
              {anchoring?.anchor ?? 50}%
            </div>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: "50%",
                backgroundColor: trump.base,
                border: `3px solid ${trump.light}`,
              }}
            />
          </div>

          {/* 점선 화살표 50→15 */}
          <svg
            width={TRACK_W}
            height={200}
            style={{ position: "absolute", inset: 0 }}
          >
            <ArrowDashed
              x1={TRACK_W * 0.5}
              x2={TRACK_W * 0.15}
              y={92}
              progress={arrowProgress}
              color={colors.text.secondary}
            />
          </svg>
        </div>

        <div
          style={{
            opacity: interpolate(frame, [60, 75], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
            fontSize: typography.size.caption,
            color: colors.text.secondary,
            textAlign: "center",
            maxWidth: 1200,
          }}
        >
          {anchoring?.illusion}
        </div>
      </div>

      {/* 하단: Truth Social 트윗 박스 + 선공권 */}
      <div
        style={{
          flex: "0 0 40%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: spacing.md,
        }}
      >
        <div
          style={{
            opacity: tweetRise.opacity,
            transform: `translateY(${tweetRise.y}px) scale(${tweetRise.scale})`,
            width: 700,
            padding: spacing.lg,
            backgroundColor: colors.bg.surface,
            border: `2px solid ${trump.base}`,
            borderRadius: radius.lg,
            display: "flex",
            flexDirection: "column",
            gap: spacing.sm,
            filter: glowDropShadow("trump", tweetGlow * tweetPulse),
          }}
        >
          <div
            style={{
              fontSize: typography.size.small,
              fontWeight: typography.weight.extrabold,
              color: trump.base,
              letterSpacing: typography.letterSpacing.wide,
            }}
          >
            {snsWeapon}
          </div>
          <div
            style={{
              fontSize: typography.size.h2,
              color: colors.text.primary,
              letterSpacing: typography.letterSpacing.tight,
              opacity: 0.8,
            }}
          >
            <span style={{ color: trump.base }}>“</span>
            <span style={{ margin: "0 8px", color: colors.text.muted }}>...</span>
            <span style={{ color: trump.base }}>”</span>
          </div>
        </div>

        <div
          style={{
            opacity: interpolate(frame, [88, 105], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
            fontSize: typography.size.h2,
            fontWeight: typography.weight.semibold,
            color: colors.text.primary,
          }}
        >
          {principle}
        </div>
      </div>
    </div>
  );
};

const ArrowDashed: React.FC<{
  x1: number;
  x2: number;
  y: number;
  progress: number;
  color: string;
}> = ({ x1, x2, y, progress, color }) => {
  const len = Math.abs(x2 - x1);
  const drawX = x1 + (x2 - x1) * progress;
  return (
    <g opacity={progress > 0 ? 1 : 0}>
      <line
        x1={x1}
        y1={y}
        x2={drawX}
        y2={y}
        stroke={color}
        strokeWidth={3}
        strokeDasharray="6 6"
      />
      {progress > 0.5 && (
        <polygon
          points={`${x2},${y} ${x2 + 12},${y - 8} ${x2 + 12},${y + 8}`}
          fill={color}
        />
      )}
    </g>
  );
};
