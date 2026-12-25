'use client'

import { useSyncExternalStore } from 'react'

// Whether the ambient movement is allowed to run. Off when the visitor's
// system asks for reduced motion, or when they press the pause button.

const REDUCED = '(prefers-reduced-motion: reduce)'
const listeners = new Set<() => void>()
let paused = false

function subscribe(onChange: () => void) {
  const query = window.matchMedia(REDUCED)
  listeners.add(onChange)
  query.addEventListener('change', onChange)
  return () => {
    listeners.delete(onChange)
    query.removeEventListener('change', onChange)
  }
}

export function toggleMotion() {
  paused = !paused
  listeners.forEach((notify) => notify())
}

export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, () => window.matchMedia(REDUCED).matches, () => false)
}

export function useMotionPaused(): boolean {
  return useSyncExternalStore(subscribe, () => paused, () => false)
}
