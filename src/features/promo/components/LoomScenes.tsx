'use client'

import { motion, useTransform } from 'framer-motion'
import { AlertOctagon, Clock } from 'lucide-react'
import { GRAIN, sphereStyle } from '@/app/components/TaskCircle'
import { DURATION, END, LOOM } from './cues'
import { Caption, Note, Rise, Scene, usePop, useTl } from './timeline'

const NEVER = 1e6
const WARM_NOTE = '#7A6248'

// The week starts running here; one second per day.
const WEEK = LOOM + 3.2
const DAY_TIMES = [0, 1, 2, 3, 4].map((d) => WEEK + d)
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
const DONE_AT = LOOM + 9.3

interface FilmTask {
  title: string
  color: string
  x: number
  y: number
  // Diameter on each day, Monday to Friday.
  sizes: number[]
  deadline?: boolean
}

const TASKS: FilmTask[] = [
  {
    title: 'Pay rent',
    color: '#C9774E',
    x: 960,
    y: 520,
    sizes: [110, 140, 190, 265, 360],
    deadline: true,
  },
  {
    title: 'Renew passport',
    color: '#4A6FA5',
    x: 1420,
    y: 430,
    sizes: [130, 160, 195, 230, 260],
  },
  {
    title: 'Call mom',
    color: '#6B8F71',
    x: 560,
    y: 360,
    sizes: [100, 110, 120, 130, 140],
  },
  {
    title: 'Fix bike',
    color: '#D1A94F',
    x: 600,
    y: 680,
    sizes: [100, 118, 136, 153, 170],
  },
  {
    title: 'Reply to Ana',
    color: '#8E6C8A',
    x: 1330,
    y: 760,
    sizes: [104, 120, 137, 154, 170],
  },
  {
    title: 'Book dentist',
    color: '#5E9C9A',
    x: 330,
    y: 540,
    sizes: [96, 112, 130, 148, 164],
  },
  {
    title: 'Gym',
    color: '#C97B84',
    x: 1650,
    y: 660,
    sizes: [96, 104, 112, 121, 130],
  },
]

function Planet({ task, index }: { task: FilmTask; index: number }) {
  const pop = usePop(LOOM + 0.4 + index * 0.12)
  const size = useTl(DAY_TIMES, task.sizes)
  const fontSize = useTransform(size, (s) => Math.max(17, s / 8.5))
  const boxShadow = useTransform(
    size,
    (s) => sphereStyle(task.color, s).boxShadow ?? 'none'
  )

  // Completing: the same exit the real circle has.
  const doneAt = task.deadline ? DONE_AT : NEVER
  const leave = useTl([doneAt, doneAt + 0.4], [0, 1])
  const scale = useTransform(
    [pop, leave],
    ([p, l]: number[]) => p * (1 + l * 0.2)
  )
  const opacity = useTransform(leave, (l) => 1 - l)
  const filter = useTransform(leave, (l) => `blur(${l * 10}px)`)

  // Deadline signal: a clock when it is close, an alert on the day.
  const soonAt = task.deadline ? WEEK + 2.2 : NEVER
  const todayAt = task.deadline ? WEEK + 3.4 : NEVER
  const reveal = useTl([soonAt, soonAt + 0.4], [0, 1])
  const iconSize = useTransform(
    [size, reveal],
    ([s, r]: number[]) => r * Math.min(48, Math.max(18, s / 7))
  )
  const clock = useTl(
    [soonAt, soonAt + 0.3, todayAt, todayAt + 0.3],
    [0, 1, 1, 0]
  )
  const alert = useTl([todayAt, todayAt + 0.3], [0, 1])

  return (
    <motion.div
      className="absolute flex items-center justify-center overflow-hidden rounded-full text-center font-bold text-[#FFF8EC]"
      style={{
        left: task.x,
        top: task.y,
        x: '-50%',
        y: '-50%',
        width: size,
        height: size,
        fontSize,
        scale,
        opacity,
        filter,
        boxShadow,
        background: sphereStyle(task.color, 100).background,
      }}
    >
      <span
        aria-hidden
        className="absolute inset-0 rounded-full opacity-60 mix-blend-multiply"
        style={{ backgroundImage: GRAIN }}
      />
      <div className="relative flex flex-col items-center gap-1 px-3">
        <motion.span
          className="relative"
          style={{ width: iconSize, height: iconSize, opacity: reveal }}
        >
          <motion.span className="absolute inset-0" style={{ opacity: clock }}>
            <Clock className="h-full w-full" />
          </motion.span>
          <motion.span className="absolute inset-0" style={{ opacity: alert }}>
            <AlertOctagon className="h-full w-full" />
          </motion.span>
        </motion.span>
        <span className="leading-tight tracking-tight drop-shadow-md">
          {task.title}
        </span>
      </div>
    </motion.div>
  )
}

function Week() {
  const day = useTl(DAY_TIMES, [0, 1, 2, 3, 4])
  const x = useTransform(day, (d) => d * 130)
  return (
    <Rise
      at={WEEK - 0.6}
      until={DONE_AT + 0.6}
      distance={-16}
      className="absolute flex font-medium"
      style={{ left: 960 - (130 * 5) / 2, top: 64, fontSize: 26 }}
    >
      <motion.span
        className="absolute rounded-full"
        style={{ x, width: 130, height: 52, background: '#1c1c1e' }}
      />
      {DAYS.map((name, i) => (
        <DayName key={name} name={name} index={i} />
      ))}
    </Rise>
  )
}

function DayName({ name, index }: { name: string; index: number }) {
  const at = WEEK + index
  // Friday stays selected once the week ends.
  const active = useTl([at - 0.5, at, at + 0.5], [0, 1, index === 4 ? 1 : 0])
  const color = useTransform(active, [0, 1], ['#8A7F6C', '#FFF8EC'])
  return (
    <motion.span
      className="relative flex items-center justify-center"
      style={{ width: 130, height: 52, color }}
    >
      {name}
    </motion.span>
  )
}

function Cursor() {
  const s = LOOM + 8.2
  const x = useTl([s, s + 0.7], [1700, 1012])
  const y = useTl([s, s + 0.7], [1010, 586])
  const opacity = useTl([s, s + 0.2, s + 1.4, s + 1.7], [0, 1, 1, 0])
  const press = useTl(
    [s + 0.8, s + 0.87, s + 0.94, s + 1.02, s + 1.09, s + 1.16],
    [1, 0.82, 1, 1, 0.82, 1]
  )
  return (
    <>
      <Ripple at={s + 0.87} />
      <Ripple at={s + 1.09} />
      <motion.svg
        className="absolute"
        width={44}
        height={44}
        viewBox="0 0 24 24"
        style={{
          left: 0,
          top: 0,
          x,
          y,
          opacity,
          scale: press,
          originX: 0,
          originY: 0,
        }}
      >
        <path
          d="M4 2.5v17l4.6-4.3 3 6.8 2.9-1.3-3-6.7H18z"
          fill="#1c1c1e"
          stroke="#FFF8EC"
          strokeWidth={1.4}
          strokeLinejoin="round"
        />
      </motion.svg>
    </>
  )
}

function Ripple({ at }: { at: number }) {
  const scale = useTl([at, at + 0.45], [0.2, 1.6])
  const opacity = useTl([at, at + 0.05, at + 0.45], [0, 0.7, 0])
  return (
    <motion.span
      className="absolute rounded-full"
      style={{
        left: 1012 - 45,
        top: 586 - 45,
        width: 90,
        height: 90,
        border: '4px solid #FFF8EC',
        scale,
        opacity,
      }}
    />
  )
}

export function Board() {
  const s = LOOM
  return (
    <Scene start={s} end={END + 0.3}>
      <Week />
      {TASKS.map((task, i) => (
        <Planet key={task.title} task={task} index={i} />
      ))}
      <Note
        at={WEEK + 0.5}
        until={WEEK + 2.9}
        x={872}
        y={300}
        color={WARM_NOTE}
      >
        due Friday
      </Note>
      <Note at={WEEK + 3.4} until={DONE_AT} x={870} y={258} color="#B5544B">
        due today!
      </Note>
      <Note
        at={WEEK + 1.2}
        until={DONE_AT}
        x={1330}
        y={226}
        rotate={3}
        color={WARM_NOTE}
      >
        high priority
      </Note>
      <Note
        at={DONE_AT + 0.8}
        until={END}
        x={1365}
        y={226}
        rotate={3}
        color={WARM_NOTE}
      >
        next up
      </Note>
      <Cursor />
      <Caption at={s + 0.6} until={s + 3}>
        In c-loom, every task is a circle.
      </Caption>
      <Caption at={s + 3.2} until={s + 7.4}>
        It grows with age, priority and its deadline.
      </Caption>
      <Caption at={s + 7.6} until={DONE_AT + 0.5}>
        The biggest one goes first.
      </Caption>
      <Caption at={DONE_AT + 0.7} until={END}>
        Double-click. Done.
      </Caption>
    </Scene>
  )
}

// ── End card ─────────────────────────────────────────────────────────────

const MARK = [
  { color: '#C9774E', size: 150, x: -70, y: 10 },
  { color: '#4A6FA5', size: 104, x: 62, y: -44 },
  { color: '#6B8F71', size: 76, x: 70, y: 62 },
]

function MarkSphere({ index }: { index: number }) {
  const { color, size, x, y } = MARK[index]
  const scale = usePop(END + 0.5 + index * 0.14, 200, 14)
  return (
    <motion.span
      className="absolute overflow-hidden rounded-full"
      style={{
        left: 960 + x,
        top: 300 + y,
        x: '-50%',
        y: '-50%',
        width: size,
        height: size,
        scale,
        ...sphereStyle(color, size),
      }}
    >
      <span
        aria-hidden
        className="absolute inset-0 rounded-full opacity-60 mix-blend-multiply"
        style={{ backgroundImage: GRAIN }}
      />
    </motion.span>
  )
}

export function EndCard() {
  return (
    <Scene start={END} end={DURATION + 5} fade={0.4}>
      {MARK.map((_, i) => (
        <MarkSphere key={i} index={i} />
      ))}
      <Rise
        at={END + 0.9}
        className="absolute inset-x-0 text-center"
        style={{
          top: 430,
          fontSize: 170,
          lineHeight: 1,
          fontFamily: 'var(--font-geist-pixel-circle)',
        }}
      >
        c-loom
      </Rise>
      <Rise
        at={END + 1.4}
        className="absolute inset-x-0 text-center font-semibold"
        style={{ top: 650, fontSize: 56, letterSpacing: '-0.035em' }}
      >
        A to-do list that shows what matters.
      </Rise>
      <Rise
        at={END + 2}
        className="absolute inset-x-0 text-center font-mono"
        style={{ top: 770, fontSize: 30, color: WARM_NOTE }}
      >
        c-loom.vercel.app
      </Rise>
    </Scene>
  )
}
