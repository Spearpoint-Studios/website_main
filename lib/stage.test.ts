import { describe, it, expect } from 'vitest'
import { createStage, HOLDS } from './stage'

const shown = (screens: number) => {
  const stage = createStage()
  stage.update(screens)
  return stage.isShown.map((check) => check())
}

describe('createStage', () => {
  it('shows only one scene, fully wiped in, at every hold', () => {
    HOLDS.forEach((screens, i) => {
      const wipes = createStage().update(screens)
      expect(wipes[i]).toBe(1)
      expect(shown(screens)).toEqual(HOLDS.map((_, j) => j === i))
    })
  })

  it('draws both scenes while one wipes over the other', () => {
    expect(shown(0.8)).toEqual([true, true, false])
    expect(shown(2)).toEqual([false, true, true])
  })

  it('knows when a scene has the stage to itself', () => {
    const stage = createStage()
    stage.update(HOLDS[1])
    expect([0, 1, 2].map(stage.isAlone)).toEqual([false, true, false])
    stage.update(0.8)
    expect([0, 1, 2].map(stage.isAlone)).toEqual([false, false, false])
  })

  it('pushes the camera in as the page scrolls', () => {
    const stage = createStage()
    stage.update(0)
    expect(stage.dolly[0]()).toBe(0)
    stage.update(0.575)
    expect(stage.dolly[0]()).toBeCloseTo(0.5)
  })
})
