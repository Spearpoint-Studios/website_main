export function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value))
}

// How far `value` has moved from `start` to `end`, held at 0 and 1 outside.
export function progressBetween(value: number, start: number, end: number): number {
  if (end === start) return value >= end ? 1 : 0
  return clamp01((value - start) / (end - start))
}

export function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2
}

export type CoverCrop = { scale: [number, number]; offset: [number, number] }

// The part of an image that `object-fit: cover` shows, as a scale and offset
// in 0..1 image space. `focus` is the matching `object-position`, also 0..1.
export function coverCrop(
  boxAspect: number,
  imageAspect: number,
  focus: [number, number],
): CoverCrop {
  const scale: [number, number] =
    boxAspect < imageAspect ? [boxAspect / imageAspect, 1] : [1, imageAspect / boxAspect]
  return {
    scale,
    offset: [(1 - scale[0]) * focus[0], (1 - scale[1]) * focus[1]],
  }
}

// When each scene on the pinned stage wipes in, in screens scrolled. The
// first scene is there from the start, so it has no wipe.
export const WIPES = [
  { start: 0.5, end: 1.15 },
  { start: 1.75, end: 2.4 },
] as const

// 0 while scene `index` is hidden, 1 once it covers the stage.
export function wipeAt(index: number, screens: number): number {
  if (index === 0) return 1
  const wipe = WIPES[index - 1]
  return wipe ? progressBetween(screens, wipe.start, wipe.end) : 0
}
