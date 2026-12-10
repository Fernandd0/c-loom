// Renders /promo to an MP4, frame by frame, so the result is smooth on any machine.
//
//   pnpm dev                 (in another terminal)
//   pnpm promo:record        → promo/c-loom.mp4
//
// Needs ffmpeg in PATH, or its path in FFMPEG. Options: PROMO_URL, PROMO_FPS.
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { chromium } from '@playwright/test'

const url = process.env.PROMO_URL ?? 'http://localhost:3000/promo?record=1'
const fps = Number(process.env.PROMO_FPS ?? 30)
const out = process.argv[2] ?? 'promo/c-loom.mp4'

mkdirSync(dirname(out), { recursive: true })

const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({
  viewport: { width: 1920, height: 1080 },
  deviceScaleFactor: 1,
})
await page.goto(url, { waitUntil: 'networkidle' })
await page.waitForFunction(() => window.__promo !== undefined)
// Hide the Next.js dev indicator.
await page.addStyleTag({
  content: 'nextjs-portal { display: none !important }',
})
await page.evaluate(() => document.fonts.ready)

const duration = await page.evaluate(() => window.__promo.duration)
const frames = Math.round(duration * fps)

const ffmpeg = spawn(
  process.env.FFMPEG ?? 'ffmpeg',
  [
    '-y',
    '-loglevel',
    'error',
    '-f',
    'image2pipe',
    '-framerate',
    String(fps),
    '-c:v',
    'png',
    '-i',
    '-',
    '-c:v',
    'libx264',
    '-preset',
    'slow',
    '-crf',
    '16',
    '-pix_fmt',
    'yuv420p',
    '-movflags',
    '+faststart',
    out,
  ],
  { stdio: ['pipe', 'inherit', 'inherit'] }
)

for (let frame = 0; frame < frames; frame++) {
  await page.evaluate((seconds) => window.__promo.seek(seconds), frame / fps)
  const png = await page.screenshot({ type: 'png' })
  if (!ffmpeg.stdin.write(png)) await once(ffmpeg.stdin, 'drain')
  if (frame % fps === 0) {
    process.stdout.write(`\r${Math.round(frame / fps)}s / ${duration}s`)
  }
}

ffmpeg.stdin.end()
await once(ffmpeg, 'close')
await browser.close()
process.stdout.write(`\rSaved ${out} (${frames} frames at ${fps} fps)\n`)
