import { easeInOut, progressBetween, wipeAt } from './scene-math'

export const SCENE_COUNT = 3

// Where each scene has the stage to itself, in screens scrolled. Used to
// bring a scene into view when someone tabs into it. The second one must
// match the #game anchor in stage.css.
export const HOLDS = [0, 1.45, 2.5] as const

// The stretch of scrolling over which each scene's camera pushes in.
const DOLLY = [
  [0, 1.15],
  [0.5, 2.4],
  [1.75, 3.6],
] as const

export type Stage = {
  update: (screens: number) => number[]
  dolly: (() => number)[]
  isShown: (() => boolean)[]
  // Whether scene `index` is the only one on stage.
  isAlone: (index: number) => boolean
}

// Holds the scroll position for the scenes, which read it on every frame
// without React having to render.
export function createStage(): Stage {
  let screens = 0
  const indexes = Array.from({ length: SCENE_COUNT }, (_, i) => i)

  const isShown = (i: number) =>
    wipeAt(i, screens) > 0 && (i === SCENE_COUNT - 1 || wipeAt(i + 1, screens) < 1)

  return {
    update(next) {
      screens = next
      return indexes.map((i) => easeInOut(wipeAt(i, screens)))
    },
    dolly: indexes.map((i) => () => progressBetween(screens, DOLLY[i][0], DOLLY[i][1])),
    isShown: indexes.map((i) => () => isShown(i)),
    isAlone: (index) => indexes.every((i) => isShown(i) === (i === index)),
  }
}
