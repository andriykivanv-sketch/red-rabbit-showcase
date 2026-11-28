'use client'

import { useEffect, useRef, ReactNode } from 'react'
import { inView, scroll, animate } from 'motion'

interface ScrollRevealProps {
  children: ReactNode
  className?: string
  delay?: number
  /** parallax drift amplitude in px while the section scrolls through the viewport; 0 disables */
  parallax?: number
}

const REVEAL_SELECTOR = '[data-su], h3, h4, p, li'

// Reveal + parallax on motion.dev primitives: inView (IntersectionObserver — no
// per-frame layout reads) toggles the CSS reveal class, scroll() drives the
// parallax through WAAPI/ScrollTimeline so it runs off the main thread where
// the browser supports it.
export default function ScrollReveal({ children, className = '', parallax = 36 }: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null)
  const innerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    const inner = innerRef.current
    if (!el || !inner) return

    // collect leaf-level targets (drop containers that hold another target)
    const all = Array.from(inner.querySelectorAll<HTMLElement>(REVEAL_SELECTOR))
    const targets = all.filter((node) => !all.some((other) => other !== node && node.contains(other)))

    targets.forEach((node, i) => {
      node.classList.add('reveal-up')
      node.style.transitionDelay = `${((i % 8) * 0.08).toFixed(2)}s`
    })

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    if (reduce) {
      // no motion → just show everything
      targets.forEach((node) => node.classList.add('in'))
      return
    }

    const stops = targets.map((node) =>
      inView(
        node,
        () => {
          node.classList.add('in')
          return () => node.classList.remove('in')
        },
        { margin: '-8% 0px -12% 0px' }
      )
    )

    const stopParallax =
      parallax > 0
        ? scroll(
            animate(
              inner,
              { transform: [`translateY(${parallax}px)`, `translateY(${-parallax}px)`] },
              { ease: 'linear' }
            ),
            { target: el, offset: ['start end', 'end start'] }
          )
        : undefined

    return () => {
      stops.forEach((stop) => stop())
      stopParallax?.()
      inner.style.transform = ''
    }
  }, [parallax])

  return (
    <div ref={ref} className={`scroll-reveal ${className}`}>
      <div ref={innerRef} className="scroll-reveal-inner" style={{ willChange: 'transform' }}>
        {children}
      </div>
    </div>
  )
}
