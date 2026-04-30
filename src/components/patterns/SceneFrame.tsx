import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { fontFamily } from "../../Root";
import {
  colors,
  layout,
  motion,
  typography,
  type ChapterKey,
} from "../../design/tokens";

interface SceneFrameProps {
  children: React.ReactNode;
  chapter?: ChapterKey;
  chapterLabel?: string; // 형식: "06 / 24"
  showBrand?: boolean;
}

// 모든 씬의 공통 골격: 단일 다크 배경 + 우상단 챕터 라벨 + 우하단 브랜드
export const SceneFrame: React.FC<SceneFrameProps> = ({
  children,
  chapterLabel,
  showBrand = false,
}) => {
  const frame = useCurrentFrame();
  const labelOpacity = interpolate(
    frame,
    [0, motion.duration.enter],
    [0, 1],
    { extrapolateRight: "clamp" },
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor: colors.bg.base,
        fontFamily,
        color: colors.text.primary,
      }}
    >
      {/* children — TrumpScene 이 absolute positioning 으로 layout 분할 */}
      {children}

      {/* 우상단 챕터 라벨 (단순 "06 / 24" 형식) */}
      {chapterLabel && (
        <div
          style={{
            position: "absolute",
            top: layout.safeArea.top,
            right: 60,
            opacity: labelOpacity,
            fontSize: typography.size.small,
            fontWeight: typography.weight.semibold,
            color: colors.text.muted,
            letterSpacing: typography.letterSpacing.wide,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {chapterLabel}
        </div>
      )}

      {/* 우하단 브랜드 마크 (비활성화) */}
    </AbsoluteFill>
  );
};
