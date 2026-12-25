'use client'

import { useEffect, useRef, useState } from 'react'
import { DepthScene } from '@/components/depth-scene'
import { MotionToggle } from '@/components/motion-toggle'
import { scenes } from '@/content/scenes'
import { createStage, HOLDS } from '@/lib/stage'

const ORDER = [scenes.forest, scenes.lagoon, scenes.town]

/**
 * The opening of the home page. Three scenes share one pinned screen, and
 * scrolling drives a spear-shaped wipe from each to the next.
 *
 * The pinning is CSS only and off for reduced motion or without JavaScript,
 * where the three scenes are ordinary full-height sections. Either way the
 * layout is settled at first paint, so links to #contact land correctly.
 */
export function StageShow({ copy }: { copy: [React.ReactNode, React.ReactNode, React.ReactNode] }) {
  const root = useRef<HTMLElement>(null)
  const pin = useRef<HTMLDivElement>(null)
  const [stage] = useState(createStage)

  useEffect(() => {
    const section = root.current
    const screen = pin.current
    if (!section || !screen) return
    const panels = [...screen.querySelectorAll<HTMLElement>('.panel')]

    const update = () => {
      const screens = -section.getBoundingClientRect().top / panels[0].offsetHeight
      const wipes = stage.update(screens)
      wipes.forEach((wipe, i) => screen.style.setProperty(`--wipe-${i}`, wipe.toFixed(4)))
      screen.style.setProperty('--lift', Math.min(1, Math.max(0, screens)).toFixed(4))
    }

    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [stage])

  // A hidden scene is still in the tab order, so bring it on stage when
  // something inside it takes keyboard focus.
  function reveal(index: number, event: React.FocusEvent<HTMLElement>) {
    const section = root.current
    const screen = pin.current
    if (!section || !screen || getComputedStyle(screen).position !== 'sticky') return
    if (!event.target.matches(':focus-visible') || stage.isAlone(index)) return
    const top = section.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top: top + HOLDS[index] * event.currentTarget.offsetHeight })
  }

  return (
    <section className="stage" ref={root}>
      <span id="game" className="stage-anchor" />
      <div className="stage-pin" ref={pin}>
        {ORDER.map((scene, i) => (
          <div key={scene.image} className={`panel panel-${i}`} onFocus={(event) => reveal(i, event)}>
            <div className="panel-body">
              <DepthScene
                scene={scene}
                dolly={stage.dolly[i]}
                isShown={stage.isShown[i]}
                priority={i === 0}
              />
              <div className="panel-shade" />
              <div className="shell panel-copy">{copy[i]}</div>
            </div>
            {i > 0 ? <div className="panel-edge" aria-hidden="true" /> : null}
          </div>
        ))}
        <MotionToggle />
      </div>
    </section>
  )
}
