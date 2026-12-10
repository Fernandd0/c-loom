'use client'

import { useEffect, useRef, type CSSProperties } from 'react'
import {
  animate,
  motion,
  useMotionValue,
  useTransform,
  type AnimationPlaybackControls,
} from 'framer-motion'
import { DURATION, LOOM, STAGE } from './cues'
import { Board, EndCard } from './LoomScenes'
import { Calendar, Intro, Kanban, Verdict } from './ProblemScenes'
import { TimeContext } from './timeline'

interface PromoHandle {
  duration: number
  // Jumps to a moment and resolves once it has been painted.
  seek: (seconds: number) => Promise<void>
}

declare global {
  interface Window {
    __promo?: PromoHandle
  }
}

// The old tools live in a cold gray world; c-loom warms it up to its paper cream.
const COLD = '#ECECEF'
const WARM = '#F3EAD8'

const PALETTE = {
  '--film-ink': '#1c1c1e',
  '--film-soft': '#55555c',
  '--film-mute': '#8e8e93',
  '--film-note': '#6b6b73',
  '--film-card': '#ffffff',
  '--film-block': '#dcdce1',
  '--film-line': '#e2e2e7',
} as CSSProperties

export default function PromoFilm({ autoplay }: { autoplay: boolean }) {
  const time = useMotionValue(0)
  const fit = useMotionValue(1)
  const playback = useRef<AnimationPlaybackControls | null>(null)

  const background = useTransform(time, [LOOM - 0.9, LOOM + 0.3], [COLD, WARM])
  const progress = useTransform(time, (t) => t / DURATION)

  useEffect(() => {
    const resize = () =>
      fit.set(
        Math.min(
          window.innerWidth / STAGE.width,
          window.innerHeight / STAGE.height
        )
      )
    resize()
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [fit])

  useEffect(() => {
    window.__promo = {
      duration: DURATION,
      seek: (seconds) =>
        new Promise((resolve) => {
          time.set(seconds)
          // Motion writes styles on the next frame; wait one more for the paint.
          requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
        }),
    }
    if (autoplay) {
      playback.current = animate(time, DURATION, {
        duration: DURATION,
        ease: 'linear',
        repeat: Infinity,
        repeatDelay: 1.5,
      })
    }
    return () => {
      playback.current?.stop()
      playback.current = null
      delete window.__promo
    }
  }, [time, autoplay])

  const scrub = (event: React.MouseEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    const seconds = ((event.clientX - box.left) / box.width) * DURATION
    if (playback.current) playback.current.time = seconds
    else time.set(seconds)
  }

  return (
    <motion.main
      className="fixed inset-0 flex items-center justify-center overflow-hidden"
      style={{ background }}
    >
      <motion.div
        className="relative shrink-0 overflow-hidden font-sans select-none"
        style={{
          ...PALETTE,
          width: STAGE.width,
          height: STAGE.height,
          scale: fit,
          background,
          color: 'var(--film-ink)',
        }}
      >
        <TimeContext.Provider value={time}>
          <Intro />
          <Calendar />
          <Kanban />
          <Verdict end={LOOM} />
          <Board />
          <EndCard />
        </TimeContext.Provider>
      </motion.div>
      {autoplay && (
        <div
          className="absolute inset-x-0 bottom-0 h-3 cursor-pointer bg-black/10"
          onClick={scrub}
        >
          <motion.div
            className="h-full origin-left bg-black/50"
            style={{ scaleX: progress }}
          />
        </div>
      )}
    </motion.main>
  )
}
