'use client'

import { useEffect, useRef, useState } from 'react'
import AssembleParticles from './AssembleParticles'

type Props = {
  lines: string[]
  subline: string
  lang: string
}

const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)

export default function LogoTransition({ lines, subline, lang }: Props) {
  const sectionRef = useRef<HTMLElement>(null)
  const [p, setP] = useState(0) // 0..1 animation progress (driven by the timeline, not raw scroll)
  // Touch devices get the smooth scroll-driven scrub instead of the hard
  // wheel/touch capture lock: on iPhone the lock fought Lenis momentum and the
  // per-frame scrollTo pin, which read as the page hanging / jerking with black
  // frames at the end of the story. The scrub path renders the same scene.
  const [coarse, setCoarse] = useState(false)
  useEffect(() => {
    setCoarse(window.matchMedia?.('(pointer: coarse)').matches ?? false)
  }, [])

  // Brand-reveal clip — loops natively for life; the bloom is scroll-driven.
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const primedRef = useRef(false)

  // Voice-over fires once when the text phase is reached.
  const startedRef = useRef(false)

  // Voice-over — language-aware clip plays as the subline reveals.
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const audioPrimedRef = useRef(false)
  // Armed only after we've seen the section from above, so a restored scroll
  // position landing mid-section on load can't auto-fire the voice-over.
  const armedRef = useRef(false)
  const mutedRef = useRef(false)
  const [muted, setMuted] = useState(false)

  // Browsers block audio with sound until the user interacts with the page.
  // Prime the element silently on the first gesture so the real play() is allowed
  // later. The element stays muted at rest; we unmute only at the real trigger.
  useEffect(() => {
    const unlock = () => {
      const a = audioRef.current
      if (a && !audioPrimedRef.current) {
        audioPrimedRef.current = true
        a.muted = true
        a.volume = 0
        a.play().then(() => { a.pause(); a.currentTime = 0 }).catch(() => {})
      }
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('touchstart', unlock)
      window.removeEventListener('keydown', unlock)
    }
    window.addEventListener('pointerdown', unlock, { passive: true })
    window.addEventListener('touchstart', unlock, { passive: true })
    window.addEventListener('keydown', unlock)
    return () => {
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('touchstart', unlock)
      window.removeEventListener('keydown', unlock)
    }
  }, [])

  // Prime the video decode pipeline so currentTime scrubbing paints on mobile.
  const primeVideo = () => {
    const v = videoRef.current
    if (!v || primedRef.current) return
    primedRef.current = true
    v.play().then(() => v.pause()).catch(() => {})
  }

  // The 2.7MB reveal clip sits below the fold; downloading it on page load was
  // the single biggest hit to mobile LCP. Start fetching only when the section
  // is within ~1.5 screens of the viewport — early enough to be ready on
  // arrival, late enough to keep first paint light.
  const videoLoadStartedRef = useRef(false)
  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting) || videoLoadStartedRef.current) return
        videoLoadStartedRef.current = true
        const v = videoRef.current
        if (v) {
          v.preload = 'auto'
          v.load()
          // Kick a muted inline play→pause the moment bytes start arriving so iOS
          // decodes and paints frame 0 — otherwise the first scrub can land on a
          // black, undecoded frame as the clip fades in at the end of the story.
          v.play().then(() => v.pause()).catch(() => {})
        }
        io.disconnect()
      },
      // Fetch ~2 screens early so the 2.7MB clip is decoded and ready before the
      // reader scrolls the final scene into view (no black frame, no pop-in).
      { rootMargin: '200% 0px' }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Hard scroll-lock timeline. The moment the pinned zone reaches the top the page
  // scroll is CAPTURED: the reader can no longer scroll up or down. Downward intent
  // (wheel / swipe / keys) drives the whole sequence forward — particles → logo clip
  // → voice-over → verdict text — and only once it completes does the page release
  // and free scrolling resume. Forward-only: you can't reverse or escape mid-scene.
  const pRef = useRef(0)
  const lockedRef = useRef(false)
  const doneRef = useRef(false)
  const lockYRef = useRef(0)
  const [locked, setLocked] = useState(false)

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    let raf = 0
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches ?? false

    const apply = (prog: number) => {
      pRef.current = prog
      setP(prog)

      const v = videoRef.current
      if (v && v.readyState >= 2) {
        const dur = v.duration || 8
        const vt = Math.min(prog / 0.5, 1) * Math.min(5.6, dur)
        if (!v.paused) v.pause()
        if (Math.abs(v.currentTime - vt) > 0.04) { try { v.currentTime = vt } catch {} }
      }

      if (prog < 0.5) armedRef.current = true

      if (prog > 0.54 && armedRef.current && !startedRef.current) {
        startedRef.current = true
        const a = audioRef.current
        if (a && !mutedRef.current) {
          a.muted = false
          a.volume = 1
          try { a.currentTime = 0 } catch {}
          a.play().catch(() => {})
        }
      }
    }

    // wheel/touch pixels needed to play the scene end-to-end
    const lockDistance = () => (window.innerHeight || 800) * 1.8

    let touchY = 0
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      if (e.deltaY > 0) advance(e.deltaY)
    }
    const onTouchStart = (e: TouchEvent) => { touchY = e.touches[0].clientY }
    const onTouchMove = (e: TouchEvent) => {
      e.preventDefault()
      const y = e.touches[0].clientY
      const dy = touchY - y // finger swipes up = scroll-down intent
      touchY = y
      if (dy > 0) advance(dy)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      const down = ['ArrowDown', 'PageDown', ' ', 'Spacebar']
      const up = ['ArrowUp', 'PageUp', 'Home', 'End']
      if (down.includes(e.key)) { e.preventDefault(); advance((window.innerHeight || 800) * 0.5) }
      else if (up.includes(e.key)) { e.preventDefault() }
    }

    const engage = () => {
      if (lockedRef.current || doneRef.current) return
      lockedRef.current = true
      lockYRef.current = el.offsetTop
      // Lenis smooth-scroll owns the page scroll via its own rAF loop; freeze it
      // AND snap it to the pin, or it keeps scrolling on momentum and the lock's
      // window.scrollTo pin loses the fight (scene just scrubs past — no lock).
      const lenis = (window as any).__lenis
      if (lenis) {
        try { lenis.scrollTo(el.offsetTop, { immediate: true, force: true }) } catch {}
        try { lenis.stop() } catch {}
      } else {
        window.scrollTo(0, el.offsetTop)
      }
      setLocked(true)
      window.addEventListener('wheel', onWheel, { passive: false })
      window.addEventListener('touchstart', onTouchStart, { passive: true })
      window.addEventListener('touchmove', onTouchMove, { passive: false })
      window.addEventListener('keydown', onKeyDown, { passive: false })
    }
    const release = () => {
      lockedRef.current = false
      doneRef.current = true
      setLocked(false)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('keydown', onKeyDown)
      const vh = window.innerHeight || 1
      const exitY = el.offsetTop + (el.offsetHeight - vh) // drop past the pin
      const lenis = (window as any).__lenis
      if (lenis) {
        try { lenis.scrollTo(exitY, { immediate: true, force: true }) } catch {}
        try { lenis.start() } catch {}
      } else {
        window.scrollTo(0, exitY)
      }
    }
    const advance = (deltaPx: number) => {
      if (!lockedRef.current) return
      const next = pRef.current + deltaPx / lockDistance()
      if (next >= 1) { apply(1); release(); return }
      apply(next < 0 ? 0 : next)
    }

    const update = () => {
      const vh = window.innerHeight || 1
      const total = Math.max(el.offsetHeight - vh, 1)
      const top = el.getBoundingClientRect().top

      if (lockedRef.current) {
        if (Math.abs(window.scrollY - lockYRef.current) > 1) window.scrollTo(0, lockYRef.current)
        return
      }

      // enter the pinned zone from above and not yet played → capture.
      // Touch devices skip the lock entirely and use the scroll-scrub below.
      if (!isCoarse && !doneRef.current && top <= 0 && top > -total) { engage(); return }

      // scrolled back above the whole section → re-arm for a replay
      if (top > vh * 0.5) doneRef.current = false

      const scrolled = Math.min(Math.max(-top, 0), total)
      apply(scrolled / total)
    }

    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('keydown', onKeyDown)
      cancelAnimationFrame(raf)
    }
  }, [])

  const toggleMute = () => {
    setMuted((m) => {
      const next = !m
      mutedRef.current = next
      const a = audioRef.current
      if (a) {
        if (next) {
          a.pause()
        } else {
          a.muted = false
          a.volume = 1
          if (startedRef.current) a.play().catch(() => {})
        }
      }
      return next
    })
  }

  // The scrubbed clip fades/sharpens in early, holds the locked logo clearly
  // visible through the reveal, then dims to a backdrop as the verdict text reveals.
  const assemble = Math.min(Math.max((p - 0.05) / 0.16, 0), 1) // fades/sharpens in
  const recede = Math.min(Math.max((p - 0.56) / 0.28, 0), 1) // then dims behind the text
  const logoScale = (0.9 + 0.1 * easeInOut(assemble)) * (1 - recede * 0.12)
  const logoOpacity = assemble * (1 - recede * 0.6) // full reveal, then ~0.4 backdrop
  const logoBlur = (1 - assemble) * 8 + recede * 4
  const logoY = -recede * 5
  const logoRadius = (1 - assemble) * 14

  // Text reveal window: starts the moment the logo locks, so the video hands off
  // straight into the verdict lines within the same scroll — no dead pinned gap.
  const textStart = 0.54
  const lineSpan = 0.05
  const subProg = Math.min(Math.max((p - 0.72) / 0.06, 0), 1)

  return (
    <section ref={sectionRef} className={`logo-transition relative bg-black ${locked ? 'select-none' : ''}`} style={{ height: '200vh' }}>
      {/* Language-aware voice-over. Drop files at /public/audio/truth-{uk,en,ru}.mp3 */}
      <audio
        ref={audioRef}
        src={`/audio/truth-${lang}.mp3`}
        preload="none"
        playsInline
      />
      <div className="sticky top-0 flex h-screen items-center justify-center overflow-hidden px-6">
        {/* ambient crimson floor glow */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{ background: 'radial-gradient(ellipse 55% 50% at 50% 50%, rgba(185,28,28,0.16), transparent 70%)' }}
        />

        {/* crimson particles burst out, then converge — the clip assembles from the cloud */}
        <AssembleParticles progress={p} count={coarse ? 80 : 150} className="z-0" />

        {/* Brand-reveal clip — blooms out of a center seed to fill the block, then recedes */}
        <video
          ref={videoRef}
          src="/brand-reveal.mp4"
          muted
          playsInline
          preload="none"
          aria-hidden
          onLoadedMetadata={() => primeVideo()}
          className="pointer-events-none absolute inset-0 z-[1] m-auto h-full w-full select-none object-contain"
          style={{
            transform: `translateY(${logoY}vh) scale(${logoScale.toFixed(3)})`,
            transformOrigin: 'center center',
            opacity: logoOpacity.toFixed(3),
            borderRadius: `${logoRadius.toFixed(1)}px`,
            filter: `drop-shadow(0 0 60px rgba(185,28,28,${(0.5 - recede * 0.35).toFixed(3)})) blur(${logoBlur.toFixed(2)}px)`,
            transition: 'filter 0.1s linear',
          }}
        />

        {/* Text — reveals line by line over the receding logo */}
        <div className="relative z-10 mx-auto max-w-3xl text-center">
          {lines.map((line, i) => {
            const at = textStart + i * lineSpan
            const lp = Math.min(Math.max((p - at) / lineSpan, 0), 1)
            const isLead = i === 0 || i === 1
            return (
              <p
                key={i}
                className={
                  isLead
                    ? 'font-serif font-medium leading-tight tracking-tight text-white'
                    : 'mt-4 text-white/55'
                }
                style={{
                  fontSize: isLead ? 'clamp(1.6rem, 5vw, 3rem)' : 'clamp(0.95rem, 2.2vw, 1.15rem)',
                  opacity: lp,
                  transform: `translateY(${(1 - lp) * 22}px)`,
                  filter: `blur(${(1 - lp) * 6}px)`,
                  marginTop: i === 2 ? 'clamp(1.5rem, 4vw, 2.5rem)' : undefined,
                }}
              >
                {line}
              </p>
            )
          })}

          {/* Subline — voice element; tap the equalizer to mute/unmute the voice-over */}
          <button
            type="button"
            onClick={toggleMute}
            aria-label={
              lang === 'en' ? (muted ? 'Unmute' : 'Mute') : lang === 'ru' ? (muted ? 'Включить звук' : 'Выключить звук') : (muted ? 'Увімкнути звук' : 'Вимкнути звук')
            }
            className="mt-10 inline-flex items-center justify-center gap-3 outline-none"
            style={{
              opacity: subProg,
              transform: `translateY(${(1 - subProg) * 16}px)`,
            }}
          >
            <span aria-hidden className={`logo-transition-voice flex items-end gap-[3px] ${muted ? 'opacity-30' : ''}`}>
              {[0, 1, 2, 3, 4].map((b) => (
                <span key={b} className="block w-[2px] rounded-full bg-red-400/80" style={{ ['--i' as any]: b, animationPlayState: muted ? 'paused' : 'running' }} />
              ))}
            </span>
            <span className="font-mono text-[11px] uppercase tracking-[0.35em] text-red-300/80">{subline}</span>
          </button>
        </div>

        {/* Scroll cue — pulses up/down while the scene holds the reader, fades as it ends */}
        <div
          aria-hidden
          className="pointer-events-none absolute bottom-8 left-1/2 z-20 -translate-x-1/2"
          style={{ opacity: p < 0.92 ? 1 : 0, transition: 'opacity 0.35s ease' }}
        >
          <div className="flex h-11 w-6 items-start justify-center rounded-full border border-white/30 p-1.5">
            <span className="lt-scroll-dot block h-2 w-1 rounded-full bg-white/80" />
          </div>
        </div>
      </div>

      <style jsx>{`
        .logo-transition-voice span {
          height: 6px;
          animation: voice-eq 1.1s ease-in-out infinite;
          animation-delay: calc(var(--i) * 0.12s);
        }
        @keyframes voice-eq {
          0%,
          100% {
            height: 5px;
            opacity: 0.5;
          }
          50% {
            height: 16px;
            opacity: 1;
          }
        }
        .lt-scroll-dot {
          animation: lt-scroll 1.5s ease-in-out infinite;
        }
        @keyframes lt-scroll {
          0%,
          100% {
            transform: translateY(0);
            opacity: 1;
          }
          50% {
            transform: translateY(14px);
            opacity: 0.3;
          }
        }
      `}</style>
    </section>
  )
}
