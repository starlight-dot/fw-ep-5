import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import {
  colors,
  getAccent,
  motion,
  spacing,
  typography,
} from "../../design/tokens";
import type { VisualProps } from "./types";

interface OutroData {
  closing?: string;
  cta?: string;
  thanks?: string;
}

const STAGGER = 8;

// 씬 24 전용 마무리 레이아웃 — 수직 중앙, 위→아래 순차 등장
export const Outro: React.FC<VisualProps<OutroData>> = ({ visualData }) => {
  const closing = visualData?.closing ?? "";
  const cta = visualData?.cta ?? "";
  const thanks = visualData?.thanks ?? "";

  return (
    <div
      style={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {closing && <Item delay={0} kind="closing" text={closing} />}
      {cta && (
        <div style={{ marginTop: spacing.sm }}>
          <Item delay={STAGGER} kind="cta" text={cta} />
        </div>
      )}
      {thanks && (
        <div style={{ marginTop: spacing.xl }}>
          <Item delay={STAGGER * 2} kind="thanks" text={thanks} />
        </div>
      )}
    </div>
  );
};

const Item: React.FC<{
  delay: number;
  kind: "closing" | "cta" | "thanks";
  text: string;
}> = ({ delay, kind, text }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame - delay;

  const enter = spring({
    frame: t,
    fps,
    config: motion.spring.soft,
  });
  const opacity = interpolate(t, [0, motion.duration.enter], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const translateY = interpolate(enter, [0, 1], [16, 0]);

  const trump = getAccent("trump");

  const styleByKind: Record<typeof kind, React.CSSProperties> = {
    closing: {
      fontSize: typography.size.h2,
      fontWeight: typography.weight.semibold,
      color: colors.text.primary,
      letterSpacing: typography.letterSpacing.normal,
    },
    cta: {
      fontSize: typography.size.body,
      fontWeight: typography.weight.regular,
      color: colors.text.secondary,
      letterSpacing: typography.letterSpacing.normal,
    },
    thanks: {
      fontSize: typography.size.title,
      fontWeight: typography.weight.extrabold,
      color: trump.base,
      letterSpacing: typography.letterSpacing.tight,
      textShadow: `0 0 32px ${trump.base}`,
    },
  };

  return (
    <div
      style={{
        opacity,
        transform: `translateY(${translateY}px)`,
        textAlign: "center",
        ...styleByKind[kind],
      }}
    >
      {text}
    </div>
  );
};
