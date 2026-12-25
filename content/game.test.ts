import { describe, it, expect } from 'vitest'
import { dinosaurs, game, inRows } from './game'

describe('game', () => {
  it('only ever links Play to a Roblox game page', () => {
    if (game.playUrl === undefined) return
    expect(game.playUrl).toMatch(/^https:\/\/www\.roblox\.com\/games\/\d+/)
  })

  it('lists each dinosaur once', () => {
    expect(new Set(dinosaurs).size).toBe(dinosaurs.length)
  })
})

describe('inRows', () => {
  it('keeps order and leaves the remainder in the last row', () => {
    expect(inRows([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]])
  })

  it('returns no rows for an empty list', () => {
    expect(inRows([], 2)).toEqual([])
  })
})
