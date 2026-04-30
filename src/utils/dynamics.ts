import { interpolate, spring } from "remotion";

// 칩이 위에서 떨어져 쌓이는 효과
export const stackDrop = (
  frame: number,
  startFrame: number,
  index: number,
  fps = 30,
) => {
  const localFrame = frame - startFrame - index * 3;
  if (localFrame < 0) return { y: -100, opacity: 0, scale: 1.2 };

  const y = spring({
    frame: localFrame,
    fps,
    from: -200,
    to: 0,
    config: { damping: 12, mass: 0.6, stiffness: 180 },
  });

  const opacity = interpolate(localFrame, [0, 5], [0, 1], {
    extrapolateRight: "clamp",
  });

  return { y, opacity, scale: 1 };
};

// 카운트업 (ease-out)
export const countUp = (
  frame: number,
  startFrame: number,
  endFrame: number,
  targetValue: number,
) => {
  const progress = interpolate(frame, [startFrame, endFrame], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const eased = 1 - Math.pow(1 - progress, 3);
  return Math.round(targetValue * eased);
};

// 펄스 (지속, 등장 후)
export const pulse = (
  frame: number,
  startFrame: number,
  intensity = 0.05,
) => {
  const localFrame = frame - startFrame;
  if (localFrame < 0) return 1;
  return 1 + Math.sin(localFrame * 0.1) * intensity;
};

// 게이지 채워지는 효과 (stroke-dashoffset 용)
export const gaugeFill = (
  frame: number,
  startFrame: number,
  duration: number,
  targetPercent: number,
  circumference: number,
) => {
  const progress = interpolate(
    frame,
    [startFrame, startFrame + duration],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const eased = 1 - Math.pow(1 - progress, 2);
  return circumference * (1 - (targetPercent / 100) * eased);
};

// 솟아오르며 커지는 효과
export const riseAndScale = (
  frame: number,
  startFrame: number,
  fps = 30,
) => {
  const y = spring({
    frame: frame - startFrame,
    fps,
    from: 80,
    to: 0,
    config: { damping: 14, mass: 0.7, stiffness: 150 },
  });
  const scale = spring({
    frame: frame - startFrame,
    fps,
    from: 0.5,
    to: 1,
    config: { damping: 10, mass: 0.5, stiffness: 200 },
  });
  const opacity = interpolate(frame - startFrame, [0, 8], [0, 1], {
    extrapolateRight: "clamp",
  });
  return { y, scale, opacity };
};

// 미세한 좌우 흔들림 (지속, 등장 후) — 검 흔들림 등
export const subtleSway = (
  frame: number,
  startFrame: number,
  amplitudeDeg = 1,
  speed = 0.05,
) => {
  const localFrame = frame - startFrame;
  if (localFrame < 0) return 0;
  return Math.sin(localFrame * speed) * amplitudeDeg;
};

// 카메라 흔들림 (트리거 프레임마다 짧게 강하게, 결정론적)
export const cameraShake = (
  frame: number,
  triggers: { at: number; intensity: number }[],
  duration = 12,
): { x: number; y: number } => {
  let x = 0;
  let y = 0;
  for (const t of triggers) {
    const local = frame - t.at;
    if (local >= 0 && local < duration) {
      const decay = 1 - local / duration;
      x += Math.sin(local * 1.9) * t.intensity * decay;
      y += Math.cos(local * 2.3) * t.intensity * decay;
    }
  }
  return { x, y };
};

// 짧은 플래시 (트리거 시 빠르게 올라갔다 천천히 감소)
export const flashEffect = (
  frame: number,
  triggerFrame: number,
  duration = 14,
  peak = 1,
): number => {
  const local = frame - triggerFrame;
  if (local < 0 || local > duration) return 0;
  return interpolate(local, [0, 3, duration], [0, peak, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
};

// 글자 단위 stagger (각 글자마다 등장 + spring scale)
export const charStagger = (
  frame: number,
  startFrame: number,
  charIndex: number,
  framesPerChar = 3,
  fps = 30,
) => {
  const localFrame = frame - startFrame - charIndex * framesPerChar;
  const opacity = interpolate(localFrame, [0, 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const scale = spring({
    frame: localFrame,
    fps,
    from: 0.4,
    to: 1,
    config: { damping: 9, mass: 0.5, stiffness: 200 },
  });
  return { opacity, scale };
};

// 칩 떨어질 때 동심원 (특정 프레임에 1번 나타나서 확산 후 사라짐)
export const ringPulse = (
  frame: number,
  triggerFrame: number,
  duration = 16,
): { radius: number; opacity: number } => {
  const local = frame - triggerFrame;
  if (local < 0 || local > duration) return { radius: 0, opacity: 0 };
  const radius = interpolate(local, [0, duration], [0, 1], {
    extrapolateRight: "clamp",
  });
  const opacity = interpolate(local, [0, 3, duration], [0, 0.7, 0], {
    extrapolateRight: "clamp",
  });
  return { radius, opacity };
};
