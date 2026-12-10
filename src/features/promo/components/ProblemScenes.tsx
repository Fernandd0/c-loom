'use client'

import { motion, useTransform } from 'framer-motion'
import { CALENDAR, INTRO, KANBAN, VERDICT } from './cues'
import { Caption, Note, Rise, Scene, usePop, useTime, useTl } from './timeline'

const TASKS = ['Call mom', 'Pay rent', 'Renew passport']

function Label({ x, y, children }: { x: number; y: number; children: string }) {
  return (
    <div
      className="absolute font-mono uppercase"
      style={{
        left: x,
        top: y,
        fontSize: 24,
        letterSpacing: '0.16em',
        color: 'var(--film-mute)',
      }}
    >
      {children}
    </div>
  )
}

// ── Intro ────────────────────────────────────────────────────────────────

function IntroDot({ index }: { index: number }) {
  const scale = usePop(INTRO + 0.25 + index * 0.035, 300, 18)
  return (
    <motion.span
      className="rounded-full"
      style={{ width: 26, height: 26, background: 'var(--film-block)', scale }}
    />
  )
}

export function Intro() {
  return (
    <Scene start={INTRO} end={CALENDAR} fade={0.4}>
      <Rise
        at={INTRO + 0.2}
        className="absolute inset-x-0 text-center font-semibold"
        style={{ top: 330, fontSize: 132, letterSpacing: '-0.045em' }}
      >
        23 things to do.
      </Rise>
      <div
        className="absolute inset-x-0 flex justify-center"
        style={{ top: 540, gap: 18 }}
      >
        {Array.from({ length: 23 }, (_, i) => (
          <IntroDot key={i} index={i} />
        ))}
      </div>
      <Note at={INTRO + 1.4} until={CALENDAR} x={770} y={640} rotate={-3}>
        <span style={{ fontSize: 72 }}>which one is first?</span>
      </Note>
    </Scene>
  )
}

// ── Calendar ─────────────────────────────────────────────────────────────

const GRID = { left: 310, top: 170, colW: 260, head: 56, rowH: 68, rows: 8 }
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
const MEETINGS = [
  { col: 0, row: 0, span: 1, title: 'Standup' },
  { col: 1, row: 5, span: 1, title: 'Design review' },
  { col: 2, row: 1, span: 1, title: '1:1' },
  { col: 3, row: 0, span: 2, title: 'Planning' },
  { col: 4, row: 2, span: 2, title: 'Demo' },
]
// When each day ends and the unfinished tasks get dragged along.
const DAY_ENDS = [CALENDAR + 3, CALENDAR + 3.9, CALENDAR + 4.8]

const colX = (col: number) => GRID.left + col * GRID.colW + 8
const rowY = (row: number) => GRID.top + GRID.head + row * GRID.rowH + 6

function Today() {
  const [a, b, c] = DAY_ENDS
  const day = useTl(
    [a - 0.2, a + 0.2, b - 0.2, b + 0.2, c - 0.2, c + 0.2],
    [0, 1, 1, 2, 2, 3]
  )
  const x = useTransform(day, (d) => GRID.left + d * GRID.colW)
  return (
    <motion.div
      className="absolute"
      style={{
        x,
        top: GRID.top,
        width: GRID.colW,
        height: GRID.head + GRID.rows * GRID.rowH,
        background: 'rgb(0 0 0 / 0.045)',
        borderTop: '4px solid var(--film-ink)',
      }}
    />
  )
}

function LooseTask({ index, title }: { index: number; title: string }) {
  const time = useTime()
  const drop = CALENDAR + 1.3 + index * 0.25
  const [a, b, c] = DAY_ENDS.map((t) => t + index * 0.07)
  const x = useTl(
    [drop, drop + 0.6, a, a + 0.5, b, b + 0.5, c, c + 0.5],
    [40, colX(0), colX(0), colX(1), colX(1), colX(2), colX(2), colX(3)]
  )
  const y = useTl([drop, drop + 0.6], [330 + index * 84, rowY(2 + index * 2)])
  const appear = useTl([CALENDAR + 0.5 + index * 0.12, CALENDAR + 0.9], [0, 1])
  const stale = useTl([a, c + 0.5], [1, 0.5])
  const opacity = useTransform([appear, stale], ([p, s]: number[]) => p * s)
  const badgeOpacity = useTl([a + 0.3, a + 0.6], [0, 1])
  const badge = useTransform(time, (t): string =>
    t < b + 0.3 ? 'moved ×1' : t < c + 0.3 ? 'moved ×2' : 'moved ×3'
  )

  return (
    <motion.div
      className="absolute flex items-center justify-between rounded-xl font-medium"
      style={{
        x,
        y,
        opacity,
        width: GRID.colW - 16,
        height: GRID.rowH - 12,
        padding: '0 12px',
        gap: 10,
        fontSize: 19,
        whiteSpace: 'nowrap',
        background: 'var(--film-card)',
        border: '2px dashed var(--film-mute)',
      }}
    >
      <span>{title}</span>
      <motion.span
        style={{
          opacity: badgeOpacity,
          fontSize: 13,
          color: 'var(--film-mute)',
        }}
      >
        {badge}
      </motion.span>
    </motion.div>
  )
}

export function Calendar() {
  const s = CALENDAR
  return (
    <Scene start={s} end={KANBAN}>
      <Label x={GRID.left} y={112}>
        Calendar
      </Label>
      <div
        className="absolute overflow-hidden rounded-2xl"
        style={{
          left: GRID.left,
          top: GRID.top,
          width: GRID.colW * 5,
          height: GRID.head + GRID.rows * GRID.rowH,
          background: 'var(--film-card)',
          border: '1px solid var(--film-line)',
        }}
      >
        {DAYS.map((day, i) => (
          <div
            key={day}
            className="absolute flex items-center justify-center font-medium"
            style={{
              left: i * GRID.colW,
              width: GRID.colW,
              height: GRID.head,
              fontSize: 22,
              color: 'var(--film-mute)',
              borderLeft: i ? '1px solid var(--film-line)' : undefined,
              bottom: 0,
              top: 0,
              alignItems: 'flex-start',
              paddingTop: 14,
            }}
          >
            {day}
          </div>
        ))}
        {Array.from({ length: GRID.rows }, (_, i) => (
          <div
            key={i}
            className="absolute inset-x-0"
            style={{
              top: GRID.head + i * GRID.rowH,
              borderTop: '1px solid var(--film-line)',
            }}
          />
        ))}
      </div>
      <Today />
      {MEETINGS.map((m) => (
        <div
          key={m.title}
          className="absolute rounded-xl font-medium"
          style={{
            left: colX(m.col),
            top: rowY(m.row),
            width: GRID.colW - 16,
            height: m.span * GRID.rowH - 12,
            padding: '12px 16px',
            fontSize: 20,
            background: 'var(--film-block)',
            color: 'var(--film-soft)',
          }}
        >
          {m.title}
        </div>
      ))}
      {TASKS.map((title, i) => (
        <LooseTask key={title} index={i} title={title} />
      ))}
      <Note at={s + 0.7} until={s + 2.3} x={44} y={212}>
        when,
        <br />
        exactly?
      </Note>
      <Note at={s + 5.3} until={KANBAN} x={1640} y={400} rotate={4}>
        still
        <br />
        not done.
      </Note>
      <Caption at={s + 0.5} until={s + 3.2}>
        Calendars need a time slot.
      </Caption>
      <Caption at={s + 3.4} until={KANBAN - 0.1}>
        Most tasks just need doing.
      </Caption>
    </Scene>
  )
}

// ── Kanban ───────────────────────────────────────────────────────────────

const BOARD = { left: 520, top: 170, colW: 340, gap: 60, height: 660 }
const CARD = { height: 60, pitch: 70 }
const TODO = [
  ['Update résumé', 'Mon'],
  ['Fix bike', '—'],
  ['Book dentist', 'Thu'],
  ['Reply to Ana', '—'],
  ['Call mom', '—'],
  ['Pay rent', 'today'],
  ['Renew passport', 'Fri'],
  ['Gym', '—'],
  ['Clean inbox', '—'],
  ['Buy gift', 'Sat'],
]
const URGENT = 5
const REVEAL = KANBAN + 3.6

function Card({
  title,
  meta,
  top,
  at,
  dim,
}: {
  title: string
  meta: string
  top: number
  at: number
  dim: boolean
}) {
  const fade = useTl([REVEAL, REVEAL + 0.5], [1, dim ? 0.3 : 1])
  return (
    <motion.div
      className="absolute"
      style={{ left: 14, right: 14, top, opacity: fade }}
    >
      <Rise
        at={at}
        distance={-26}
        className="flex items-center justify-between rounded-xl font-medium"
        style={{
          height: CARD.height,
          padding: '0 18px',
          fontSize: 22,
          background: 'var(--film-card)',
          border: '1px solid var(--film-line)',
        }}
      >
        <span>{title}</span>
        <span style={{ fontSize: 17, color: 'var(--film-mute)' }}>{meta}</span>
      </Rise>
    </motion.div>
  )
}

function Column({
  index,
  name,
  children,
}: {
  index: number
  name: React.ReactNode
  children?: React.ReactNode
}) {
  return (
    <div
      className="absolute overflow-hidden rounded-2xl"
      style={{
        left: BOARD.left + index * (BOARD.colW + BOARD.gap),
        top: BOARD.top,
        width: BOARD.colW,
        height: BOARD.height,
        background: 'var(--film-block)',
      }}
    >
      <div
        className="font-semibold"
        style={{
          padding: '18px 22px',
          fontSize: 22,
          color: 'var(--film-soft)',
        }}
      >
        {name}
      </div>
      {children}
      <div
        className="absolute inset-x-0 bottom-0"
        style={{
          height: 90,
          background: 'linear-gradient(transparent, var(--film-block))',
        }}
      />
    </div>
  )
}

function Circled() {
  const pathLength = useTl([REVEAL + 0.1, REVEAL + 0.8], [0, 1])
  const opacity = useTl([REVEAL + 0.1, REVEAL + 0.2], [0, 1])
  return (
    <svg
      className="absolute overflow-visible"
      style={{
        left: BOARD.left - 14,
        top: BOARD.top + 62 + URGENT * CARD.pitch - 16,
      }}
      width={BOARD.colW + 28}
      height={CARD.height + 32}
      fill="none"
    >
      <motion.ellipse
        cx={(BOARD.colW + 28) / 2}
        cy={(CARD.height + 32) / 2}
        rx={(BOARD.colW + 20) / 2}
        ry={(CARD.height + 24) / 2}
        stroke="#B5544B"
        strokeWidth={4}
        strokeLinecap="round"
        style={{ pathLength, opacity, rotate: -2 }}
      />
    </svg>
  )
}

export function Kanban() {
  const s = KANBAN
  const time = useTime()
  const count = useTransform(time, (t) =>
    String(Math.round(Math.min(47, Math.max(3, 3 + (t - s - 0.5) * 14))))
  )
  return (
    <Scene start={s} end={VERDICT}>
      <Label x={BOARD.left} y={112}>
        Kanban board
      </Label>
      <Column
        index={0}
        name={
          <span className="flex justify-between">
            <span>To do</span>
            <motion.span style={{ color: 'var(--film-mute)' }}>
              {count}
            </motion.span>
          </span>
        }
      >
        {TODO.map(([title, meta], i) => (
          <Card
            key={title}
            title={title}
            meta={meta}
            top={62 + i * CARD.pitch}
            at={s + 0.5 + i * 0.22}
            dim={i !== URGENT}
          />
        ))}
      </Column>
      <Column index={1} name="Doing">
        <Card title="Tax return" meta="—" top={62} at={s + 0.3} dim />
        <Card
          title="Plan trip"
          meta="—"
          top={62 + CARD.pitch}
          at={s + 0.4}
          dim
        />
      </Column>
      <Column index={2} name="Done">
        <Card title="Water plants" meta="—" top={62} at={s + 0.35} dim />
      </Column>
      <Circled />
      <Note
        at={REVEAL + 0.5}
        until={VERDICT}
        x={84}
        y={BOARD.top + 400}
        color="#B5544B"
      >
        due today.
        <br />
        looks like the rest.
      </Note>
      <Caption at={s + 0.5} until={REVEAL - 0.2}>
        Boards make every card the same size.
      </Caption>
      <Caption at={REVEAL} until={VERDICT - 0.1}>
        The urgent one is buried.
      </Caption>
    </Scene>
  )
}

// ── Verdict ──────────────────────────────────────────────────────────────

export function Verdict({ end }: { end: number }) {
  return (
    <Scene start={VERDICT} end={end} fade={0.4}>
      <Rise
        at={VERDICT + 0.3}
        className="absolute inset-x-0 text-center font-semibold"
        style={{
          top: 370,
          fontSize: 92,
          letterSpacing: '-0.04em',
          color: 'var(--film-mute)',
        }}
      >
        They store your tasks.
      </Rise>
      <Rise
        at={VERDICT + 1.3}
        className="absolute inset-x-0 text-center font-semibold"
        style={{ top: 500, fontSize: 92, letterSpacing: '-0.04em' }}
      >
        None tells you what’s next.
      </Rise>
    </Scene>
  )
}
