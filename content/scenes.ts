import type { SceneEffect } from '@/lib/depth-renderer'

// Each scene is one of the studio's own pictures plus a depth map of it, a
// grey-scale image of the same framing where white is near and black is far.
export type Scene = {
  image: string
  depth: string
  alt: string
  // The point that stays in view when a narrow screen crops the picture.
  focus: [number, number]
  effect: SceneEffect
}

export const scenes = {
  forest: {
    image: '/media/scenes/forest.webp',
    depth: '/media/scenes/forest-depth.webp',
    alt: 'Two theropod dinosaurs roaring at each other among ferns and boulders in a misty forest.',
    focus: [0.56, 0.5],
    effect: 'motes',
  },
  lagoon: {
    image: '/media/scenes/lagoon.webp',
    depth: '/media/scenes/lagoon-depth.webp',
    alt: 'A mosasaur breaching out of the lagoon in front of the stadium stands.',
    focus: [0.56, 0.6],
    effect: 'water',
  },
  town: {
    image: '/media/scenes/town.webp',
    depth: '/media/scenes/town-depth.webp',
    alt: 'The town at night, lit by lamp posts and neon signs, with palm trees and an arcade.',
    focus: [0.35, 0.4],
    effect: 'glow',
  },
} satisfies Record<string, Scene>
