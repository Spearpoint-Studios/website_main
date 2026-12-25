import { describe, it, expect } from 'vitest'
import { coverCrop, easeInOut, progressBetween, wipeAt, WIPES } from './scene-math'

describe('progressBetween', () => {
  it('holds at both ends and is linear between them', () => {
    expect(progressBetween(-5, 0, 10)).toBe(0)
    expect(progressBetween(5, 0, 10)).toBe(0.5)
    expect(progressBetween(50, 0, 10)).toBe(1)
  })

  it('steps instead of dividing by zero when the range is empty', () => {
    expect(progressBetween(1, 2, 2)).toBe(0)
    expect(progressBetween(2, 2, 2)).toBe(1)
  })
})

describe('easeInOut', () => {
  it('starts at 0, passes the middle, ends at 1', () => {
    expect([easeInOut(0), easeInOut(0.5), easeInOut(1)]).toEqual([0, 0.5, 1])
  })
})

describe('coverCrop', () => {
  it('shows the whole image when the shapes match', () => {
    expect(coverCrop(2, 2, [0.5, 0.5])).toEqual({ scale: [1, 1], offset: [0, 0] })
  })

  it('crops the sides of a wide image in a tall box, around the focus', () => {
    expect(coverCrop(0.5, 2, [1, 0.5])).toEqual({ scale: [0.25, 1], offset: [0.75, 0] })
  })

  it('crops top and bottom of a tall image in a wide box', () => {
    expect(coverCrop(4, 2, [0.5, 0])).toEqual({ scale: [1, 0.5], offset: [0, 0] })
  })
})

describe('wipeAt', () => {
  it('always shows the first scene', () => {
    expect(wipeAt(0, 0)).toBe(1)
  })

  it('finishes one wipe before the next begins, so each scene gets a hold', () => {
    expect(WIPES[0].end).toBeLessThan(WIPES[1].start)
    expect(wipeAt(1, WIPES[0].end)).toBe(1)
    expect(wipeAt(2, WIPES[0].end)).toBe(0)
  })

  it('hides a scene that has no wipe', () => {
    expect(wipeAt(9, 100)).toBe(0)
  })
})
