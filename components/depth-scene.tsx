'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { createDepthRenderer, type DepthRenderer } from '@/lib/depth-renderer'
import { useMotionPaused, useReducedMotion } from '@/lib/motion'
import type { Scene } from '@/content/scenes'

const MAX_PIXEL_RATIO = 1.5
const MAX_WIDTH = 1920

type DepthSceneProps = {
  scene: Scene
  // How far the camera has pushed in, 0..1, read on every frame.
  dolly?: () => number
  // Lets a parent that hides the scene stop it drawing.
  isShown?: () => boolean
  priority?: boolean
}

/**
 * One of the studio's renders, brought to life. The plain image is always
 * there underneath: it is what the server sends, and what stays if WebGL is
 * missing or the visitor prefers reduced motion.
 */
export function DepthScene({ scene, dolly, isShown, priority = false }: DepthSceneProps) {
  const root = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const reduced = useReducedMotion()
  const paused = useMotionPaused()
  const pausedRef = useRef(paused)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    pausedRef.current = paused
  }, [paused])

  useEffect(() => {
    const host = root.current
    const canvas = canvasRef.current
    const image = host?.querySelector('img')
    if (reduced || !host || !canvas || !image) return

    let renderer: DepthRenderer | null = null
    let frame = 0
    let stopped = false
    let onScreen = true
    let time = 0
    let last = 0
    const target: [number, number] = [0, 0]
    const view: [number, number] = [0, 0]

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick)
      const step = Math.min(0.05, (now - last) / 1000)
      last = now
      if (!renderer || !onScreen || (isShown && !isShown())) return

      if (!pausedRef.current) time += step
      // A slow sway, so the depth shows without a mouse as well.
      const sway = [Math.sin(time * 0.35) * 0.45, Math.sin(time * 0.27 + 1) * 0.3]
      const ease = 1 - Math.exp(-step * 4)
      view[0] += (target[0] + sway[0] - view[0]) * ease
      view[1] += (target[1] + sway[1] - view[1]) * ease
      renderer.draw({ view, dolly: dolly?.() ?? 0, time })
    }

    const onPointer = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || pausedRef.current) return
      target[0] = (event.clientX / window.innerWidth) * 2 - 1
      target[1] = (event.clientY / window.innerHeight) * 2 - 1
    }

    const sizer = new ResizeObserver(() => {
      const box = host.getBoundingClientRect()
      if (!renderer || box.width === 0 || box.height === 0) return
      const ratio = Math.min(
        window.devicePixelRatio || 1,
        MAX_PIXEL_RATIO,
        MAX_WIDTH / box.width,
      )
      renderer.resize(Math.round(box.width * ratio), Math.round(box.height * ratio))
    })

    const watcher = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
    })

    const onLost = () => {
      stopped = true
      cancelAnimationFrame(frame)
      setReady(false)
    }

    async function start(source: HTMLImageElement, surface: HTMLCanvasElement, box: HTMLElement) {
      const depth = new window.Image()
      depth.src = scene.depth
      await Promise.all([source.decode(), depth.decode()])
      if (stopped) return
      renderer = createDepthRenderer(surface, source, depth, scene.focus, scene.effect)
      if (!renderer) return
      sizer.observe(box)
      watcher.observe(box)
      last = performance.now()
      frame = requestAnimationFrame(tick)
      setReady(true)
    }

    window.addEventListener('pointermove', onPointer, { passive: true })
    canvas.addEventListener('webglcontextlost', onLost)
    // A picture that fails to load leaves the plain image in place.
    start(image, canvas, host).catch(() => {})

    return () => {
      stopped = true
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', onPointer)
      canvas.removeEventListener('webglcontextlost', onLost)
      sizer.disconnect()
      watcher.disconnect()
      renderer?.dispose()
    }
  }, [scene, reduced, dolly, isShown])

  return (
    <div ref={root} className="scene">
      <Image
        src={scene.image}
        alt={scene.alt}
        fill
        // On a tall screen the picture is as wide as its height demands.
        sizes="max(100vw, 178vh)"
        priority={priority}
        loading={priority ? undefined : 'eager'}
        className="scene-image"
        style={{ objectPosition: `${scene.focus[0] * 100}% ${scene.focus[1] * 100}%` }}
      />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={ready && !reduced ? 'scene-canvas is-ready' : 'scene-canvas'}
      />
    </div>
  )
}
