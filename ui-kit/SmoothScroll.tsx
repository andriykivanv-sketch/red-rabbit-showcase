'use client'

import { useEffect } from 'react'
import Lenis from 'lenis'

export default function SmoothScroll() {
  useEffect(() => {
    // syncTouch routes iOS touch scrolling through Lenis's own rAF loop instead
    // of native momentum. Without it, scrollY is reported to JS in lagged/coarse
    // steps while the compositor scrolls at 60fps — so the scroll-scrubbed canvas
    // hero shudders against the natively-composited caption. syncTouch makes the
    // scroll position and the canvas repaint advance in the same tick → smooth.
    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      syncTouch: true,
      syncTouchLerp: 0.1,
      touchMultiplier: 1,
      wheelMultiplier: 1,
    })

    // expose the instance so a scroll-locked scene (LogoTransition) can freeze
    // Lenis while it captures the wheel/touch — otherwise Lenis keeps driving the
    // page scroll on its own rAF and overrides the lock's pin every tick.
    ;(window as any).__lenis = lenis

    let rafId: number
    const raf = (time: number) => {
      lenis.raf(time)
      rafId = requestAnimationFrame(raf)
    }
    rafId = requestAnimationFrame(raf)

    return () => {
      cancelAnimationFrame(rafId)
      if ((window as any).__lenis === lenis) delete (window as any).__lenis
      lenis.destroy()
    }
  }, [])

  return null
}
