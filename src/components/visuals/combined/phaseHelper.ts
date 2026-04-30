import { interpolate } from "remotion";

export function getPhaseSplit(
  ratio: number,
  totalFrames: number,
  minTailFrames = 30,
): { first: number; second: number } {
  const split = Math.max(
    Math.min(Math.ceil(ratio * totalFrames), totalFrames - minTailFrames),
    minTailFrames,
  );
  return { first: split, second: Math.max(totalFrames - split, minTailFrames) };
}

export function getPhaseBoundaries(
  ratios: number[],
  totalFrames: number,
): Array<{ start: number; end: number }> {
  const boundaries: Array<{ start: number; end: number }> = [];
  let prev = 0;
  for (const r of ratios) {
    const end = Math.max(Math.ceil(r * totalFrames), prev + 1);
    boundaries.push({ start: prev, end });
    prev = end;
  }
  return boundaries;
}

/**
 * Two-phase crossfade opacity around a single split point.
 */
export function getCrossfade(
  frame: number,
  split: number,
  fade = 6,
): { first: number; second: number } {
  const first = interpolate(frame, [split - fade, split + fade], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const second = interpolate(frame, [split - fade, split + fade], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return { first, second };
}

/**
 * N-phase crossfade opacity around (N-1) split points.
 */
export function getMultiCrossfade(
  frame: number,
  splits: number[],
  fade = 6,
): number[] {
  const opacities: number[] = [];
  for (let i = 0; i <= splits.length; i++) {
    const startSplit = i === 0 ? null : splits[i - 1];
    const endSplit = i === splits.length ? null : splits[i];
    const fadeIn =
      startSplit === null
        ? 1
        : interpolate(frame, [startSplit - fade, startSplit + fade], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
    const fadeOut =
      endSplit === null
        ? 1
        : interpolate(frame, [endSplit - fade, endSplit + fade], [1, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
    opacities.push(Math.min(fadeIn, fadeOut));
  }
  return opacities;
}
