'use client'

import { toggleMotion, useMotionPaused, useReducedMotion } from '@/lib/motion'

export function MotionToggle() {
  const paused = useMotionPaused()
  // Nothing moves by itself under reduced motion, so there is nothing to pause.
  if (useReducedMotion()) return null

  return (
    <button type="button" className="motion-toggle" onClick={toggleMotion}>
      <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
        <path d={paused ? 'M7 4v16l13-8z' : 'M6 4h4v16H6zM14 4h4v16h-4z'} />
      </svg>
      <span className="visually-hidden">
        {paused ? 'Play background motion' : 'Pause background motion'}
      </span>
    </button>
  )
}
