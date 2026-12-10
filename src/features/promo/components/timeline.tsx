'use client'

import {
  createContext,
  useContext,
  useMemo,
  type CSSProperties,
  type ReactNode,
} from 'react'
import {
  easeInOut,
  motion,
  spring,
  useTransform,
  type EasingFunction,
  type MotionValue,
} from 'framer-motion'

// The whole film is a pure function of one clock (seconds), so it can be played
// live or rendered frame by frame without drift.
export const TimeContext = createContext<MotionValue<number> | null>(null)

export function useTime(): MotionValue<number> {
  const time = useContext(TimeContext)
  if (!time) throw new Error('useTime must be used inside the promo film')
  return time
}

// Keyframes on the film clock.
export function useTl(
  times: number[],
  values: number[],
  ease: EasingFunction = easeInOut
): MotionValue<number> {
  return useTransform(useTime(), times, values, { ease })
}

// 0 → 1 → 0 between two moments.
export function useWindow(start: number, end: number, fade = 0.4) {
  return useTl([start, start + fade, end - fade, end], [0, 1, 1, 0])
}

// A spring from 0 to 1 that starts at `at`, sampled from the clock.
export function usePop(at: number, stiffness = 220, damping = 16) {
  const generator = useMemo(
    () => spring({ keyframes: [0, 1], stiffness, damping }),
    [stiffness, damping]
  )
  return useTransform(useTime(), (t) =>
    t <= at ? 0 : generator.next((t - at) * 1000).value
  )
}

export function Scene({
  start,
  end,
  fade = 0.5,
  children,
}: {
  start: number
  end: number
  fade?: number
  children: ReactNode
}) {
  const opacity = useWindow(start, end, fade)
  return (
    <motion.div className="absolute inset-0" style={{ opacity }}>
      {children}
    </motion.div>
  )
}

// Fades in while rising a little; optionally fades out again.
export function Rise({
  at,
  until,
  distance = 28,
  className,
  style,
  children,
}: {
  at: number
  until?: number
  distance?: number
  className?: string
  style?: CSSProperties
  children: ReactNode
}) {
  const out = until ?? Number.MAX_SAFE_INTEGER
  const opacity = useTl([at, at + 0.45, out - 0.35, out], [0, 1, 1, 0])
  const y = useTl([at, at + 0.6], [distance, 0])
  return (
    <motion.div className={className} style={{ ...style, opacity, y }}>
      {children}
    </motion.div>
  )
}

export function Caption({
  at,
  until,
  children,
}: {
  at: number
  until: number
  children: ReactNode
}) {
  return (
    <Rise
      at={at}
      until={until}
      className="absolute inset-x-0 text-center font-semibold"
      style={{ top: 912, fontSize: 60, letterSpacing: '-0.035em' }}
    >
      {children}
    </Rise>
  )
}

// A handwritten aside, like the notes on the landing page.
export function Note({
  at,
  until,
  x,
  y,
  rotate = -4,
  color,
  children,
}: {
  at: number
  until: number
  x: number
  y: number
  rotate?: number
  color?: string
  children: ReactNode
}) {
  return (
    <Rise
      at={at}
      until={until}
      distance={12}
      className="absolute whitespace-nowrap"
      style={{
        left: x,
        top: y,
        rotate: `${rotate}deg`,
        fontFamily: 'var(--font-caveat)',
        fontSize: 44,
        lineHeight: 1,
        color: color ?? 'var(--film-note)',
      }}
    >
      {children}
    </Rise>
  )
}
