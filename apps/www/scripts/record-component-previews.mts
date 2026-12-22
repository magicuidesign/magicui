import { execFile, spawn, type ChildProcess } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { pathToFileURL } from "node:url"
import { promisify } from "node:util"

import {
  getComponentPreviewPrefix,
  isStaticComponentPreview,
} from "../config/component-previews"

const execFileAsync = promisify(execFile)

const DEFAULT_BASE_URL = "http://127.0.0.1:3010"
const VIEWPORT = { width: 960, height: 600 }
const TARGET_WIDTH = 640
const TARGET_HEIGHT = 400
const TARGET_FPS = 30
const CLIP_DURATION_SECONDS = 4.0
const MIN_CLIP_DURATION_SECONDS = 3.5
const TAIL_PAD_MS = 1600
const MAX_MP4_BYTES = 800 * 1024
const MIN_ASSET_BYTES = 2 * 1024
const LIGHT_BORDER_MIN_LUMA = 220
const DARK_BORDER_MAX_LUMA = 35
const MOTION_RGB_THRESHOLD = 12
const DEFAULT_MIN_MOTION_PIXELS = 250

type Theme = "light" | "dark"

interface ComponentTarget {
  slug: string
  demoName: string
  isStatic: boolean
}

interface CliOptions {
  only: Set<string> | null
  skipExisting: boolean
  upload: boolean
  uploadOnly: boolean
  captureConcurrency: number
  encodeConcurrency: number
  baseUrl: string
  outDir: string
}

interface R2UploadConfig {
  mcpUrl: string
  accountId: string
  bucket: string
  prefix: string
  cdnBase: string
}

interface ProbeInfo {
  duration: number
  width: number
  height: number
  fps: number
}

interface AssetMetrics {
  mp4Bytes: number
  webmBytes: number
  webpBytes: number
  mp4Duration: number
  webmDuration: number
  width: number
  height: number
  fps: number
  posterStdDev: number
  posterBorderLuma: number
  peakChangedPixels: number
  isStatic: boolean
}

interface CaptureJob {
  target: ComponentTarget
  theme: Theme
  rawDir: string
  rawVideoPath: string
  trimStartSec: number
  posterOffsetSec: number
  stageDir: string
}

interface RecordingReport {
  slug: string
  demoName: string
  isStatic: boolean
  light: AssetMetrics
  dark: AssetMetrics
  warnings: string[]
}

const DEMO_OVERRIDES: Record<string, string> = {
  android: "android-demo-3",
  "animated-gradient-text": "animated-gradient-text-demo-2",
  backlight: "backlight-image-demo",
  "dot-pattern": "dot-pattern-with-glow-effect",
  "interactive-grid-pattern": "interactive-grid-pattern-demo-2",
  "noise-texture": "noise-texture-demo-2",
  "rainbow-button": "rainbow-button-intelligence",
  safari: "safari-demo-3",
  "shimmer-button": "shimmer-button-aurora",
}

const ARMED_MOUNT_COMPONENTS = new Set([
  "animated-beam",
  "animated-circular-progress-bar",
  "animated-list",
  "blur-fade",
  "comic-text",
  "dia-text-reveal",
  "highlighter",
  "morphing-text",
  "number-ticker",
  "pixel-image",
  "shiny-button",
  "terminal",
  "text-animate",
  "typing-animation",
  "word-rotate",
])

const POINTER_SWEEP_COMPONENTS = new Set([
  "lens",
  "dither",
  "shimmer-button",
  "shiny-button",
  "rainbow-button",
  "pulsating-button",
  "neon-gradient-card",
  "border-beam",
  "shine-border",
  "icon-cloud",
  "globe",
  "particles",
])

/**
 * Button examples that get a clip of their own. Each clip shows one example.
 * The number is how many presses bring it back to its first state, so it loops.
 */
const PRESS_CLIPS: Record<string, number> = {
  "rainbow-button-dispersion": 2,
  "rainbow-button-fluted": 2,
  "rainbow-button-intelligence": 1,
  "rainbow-button-mesh": 2,
  "rainbow-button-oil-slick": 2,
  "rainbow-button-projection": 2,
  "ripple-button-arcade": 2,
  "ripple-button-shader-contour": 2,
  "ripple-button-shader-ember": 2,
  "ripple-button-shader-liquid": 2,
  "ripple-button-shader-matrix": 2,
  "ripple-button-shader-mercury": 2,
  "ripple-button-shader-prism": 2,
  "shimmer-button-afterburner": 2,
  "shimmer-button-aurora": 4,
  "shimmer-button-bubblegum": 2,
  "shimmer-button-glossy": 2,
  "shimmer-button-jackpot": 2,
  "shimmer-button-sonar": 2,
  "shimmer-button-titanium": 2,
}
const PRESS_VIEWPORT = { width: 480, height: 300 }

const WIDE_VIEWPORT_COMPONENTS = new Set(["bento-grid"])

const POSTER_OFFSET_OVERRIDES: Record<string, number> = {
  "animated-circular-progress-bar": 2.3,
  "animated-list": 2.6,
  "animated-theme-toggler": 0.25,
  "blur-fade": 2.8,
  "dia-text-reveal": 2.6,
  "file-tree": 0.25,
  "hero-video-dialog": 0.25,
  highlighter: 2.8,
  "hyper-text": 3.55,
  "morphing-text": 0.8,
  "number-ticker": 2.8,
  "pixel-image": 2.6,
  "scroll-progress": 1.85,
  terminal: 3.65,
  "text-3d-flip": 3.55,
  "text-animate": 2.7,
  "text-reveal": 3.45,
  "typing-animation": 2.8,
  "word-rotate": 0.3,
}

const MIN_MOTION_OVERRIDES: Record<string, number> = {
  "animated-shiny-text": 120,
  "dot-pattern": 120,
  "line-shadow-text": 120,
  "shiny-button": 120,
}

function parseArgs(argv: string[]): CliOptions {
  let only: Set<string> | null = null
  let skipExisting = false
  let upload = false
  let uploadOnly = false
  let captureConcurrency = 3
  let encodeConcurrency = 4
  let baseUrl = DEFAULT_BASE_URL
  let outDir = path.join(os.tmpdir(), "magicui-previews-v2")

  for (const arg of argv) {
    if (arg.startsWith("--only=")) {
      const list = arg
        .slice("--only=".length)
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
      only = new Set(list)
    } else if (arg === "--skip-existing") {
      skipExisting = true
    } else if (arg === "--upload") {
      upload = true
    } else if (arg === "--upload-only") {
      uploadOnly = true
      upload = true
    } else if (arg.startsWith("--concurrency=")) {
      const parsed = Number.parseInt(arg.slice("--concurrency=".length), 10)
      if (Number.isFinite(parsed) && parsed > 0) {
        captureConcurrency = parsed
      }
    } else if (arg.startsWith("--encode-concurrency=")) {
      const parsed = Number.parseInt(
        arg.slice("--encode-concurrency=".length),
        10
      )
      if (Number.isFinite(parsed) && parsed > 0) {
        encodeConcurrency = parsed
      }
    } else if (arg.startsWith("--base-url=")) {
      baseUrl = arg.slice("--base-url=".length).replace(/\/$/, "")
    } else if (arg.startsWith("--out-dir=")) {
      outDir = arg.slice("--out-dir=".length)
    }
  }

  return {
    only,
    skipExisting,
    upload,
    uploadOnly,
    captureConcurrency,
    encodeConcurrency,
    baseUrl,
    outDir,
  }
}

function getR2UploadConfig(): R2UploadConfig {
  const mcpUrl = process.env.R2_MCP_URL?.trim() ?? ""
  const accountId = process.env.R2_ACCOUNT_ID?.trim() ?? ""
  const bucket = process.env.R2_BUCKET?.trim() ?? ""
  const prefix = (process.env.R2_PREFIX?.trim() ?? "").replace(/^\/+|\/+$/g, "")
  const cdnBase = (
    process.env.PREVIEW_CDN_BASE?.trim() || "https://cdn.magicui.design"
  ).replace(/\/$/, "")

  const missing: string[] = []
  if (!mcpUrl) {
    missing.push("R2_MCP_URL")
  }
  if (!accountId) {
    missing.push("R2_ACCOUNT_ID")
  }
  if (!bucket) {
    missing.push("R2_BUCKET")
  }
  if (missing.length > 0) {
    throw new Error(
      `Upload requires environment variables: ${missing.join(", ")}`
    )
  }

  const endpoint = new URL(mcpUrl)
  if (
    endpoint.protocol !== "https:" ||
    endpoint.username ||
    endpoint.password
  ) {
    throw new Error("Use an HTTPS MCP endpoint without embedded credentials.")
  }
  if (!/^[a-z0-9-]+$/.test(bucket) || !/^[a-f0-9]{32}$/.test(accountId)) {
    throw new Error("Check the R2 account ID and bucket name.")
  }
  return { mcpUrl: endpoint.href, accountId, bucket, prefix, cdnBase }
}

function discoverComponents(wwwRoot: string): ComponentTarget[] {
  const docsDir = path.join(wwwRoot, "content", "docs", "components")
  const files = fs
    .readdirSync(docsDir)
    .filter((file) => file.endsWith(".mdx") && file !== "index.mdx")
    .sort()

  const targets: ComponentTarget[] = []
  for (const file of files) {
    const slug = file.replace(/\.mdx$/, "")
    const content = fs.readFileSync(path.join(docsDir, file), "utf8")
    const match = content.match(/<ComponentPreview\s+[^>]*name="([^"]+)"/)
    const demoName = DEMO_OVERRIDES[slug] ?? match?.[1] ?? `${slug}-demo`
    const isStatic = isStaticComponentPreview(slug)
    targets.push({ slug, demoName, isStatic })
  }
  for (const demoName of Object.keys(PRESS_CLIPS)) {
    if (!targets.some((target) => target.demoName === demoName)) {
      targets.push({ slug: demoName, demoName, isStatic: false })
    }
  }

  return targets
}

function findBrowserExecutable(): string | undefined {
  const candidates = [
    process.env.BROWSER_PATH,
    process.env.EDGE_PATH,
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/microsoft-edge",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
  ].filter((p): p is string => Boolean(p))

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate
    }
  }

  return undefined
}

async function loadPlaywright(): Promise<PlaywrightModule> {
  if (process.env.PLAYWRIGHT_MODULE) {
    const mod = await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE).href)
    return (mod.default ?? mod) as PlaywrightModule
  }

  for (const pkg of ["playwright-core", "playwright"]) {
    try {
      const mod = await import(pkg)
      return (mod.default ?? mod) as PlaywrightModule
    } catch {
      // try next package
    }
  }

  throw new Error(
    "Playwright not found. Install playwright-core (or playwright) or set PLAYWRIGHT_MODULE."
  )
}

async function runFfmpeg(args: string[]): Promise<void> {
  try {
    await execFileAsync("ffmpeg", args, {
      encoding: "utf8",
      windowsHide: true,
      maxBuffer: 16 * 1024 * 1024,
    })
  } catch (err) {
    const stderr =
      err && typeof err === "object" && "stderr" in err
        ? String((err as { stderr?: unknown }).stderr ?? "").slice(-600)
        : String(err)
    throw new Error(`ffmpeg failed: ${stderr}`)
  }
}

async function probeMedia(filePath: string): Promise<ProbeInfo> {
  const { stdout } = await execFileAsync(
    "ffprobe",
    [
      "-v",
      "error",
      "-select_streams",
      "v:0",
      "-show_entries",
      "stream=width,height,r_frame_rate,avg_frame_rate,duration:format=duration",
      "-of",
      "json",
      filePath,
    ],
    {
      encoding: "utf8",
      windowsHide: true,
      maxBuffer: 4 * 1024 * 1024,
    }
  )

  const parsed = JSON.parse(stdout) as {
    streams?: Array<{
      width?: number
      height?: number
      r_frame_rate?: string
      avg_frame_rate?: string
      duration?: string
    }>
    format?: { duration?: string }
  }

  const stream = parsed.streams?.[0]
  if (!stream) {
    throw new Error(`ffprobe found no video stream in ${filePath}`)
  }

  const parseRate = (rate?: string): number => {
    if (!rate) {
      return 0
    }
    const [numStr, denStr] = rate.split("/")
    const num = Number(numStr)
    const den = Number(denStr ?? "1")
    if (!Number.isFinite(num) || !Number.isFinite(den) || den === 0) {
      return 0
    }
    return num / den
  }

  const duration = Number(stream.duration ?? parsed.format?.duration ?? 0)
  const fps = parseRate(stream.avg_frame_rate) || parseRate(stream.r_frame_rate)

  return {
    duration: Number.isFinite(duration) ? duration : 0,
    width: stream.width ?? 0,
    height: stream.height ?? 0,
    fps,
  }
}

async function analyzeWebpPoster(webpPath: string): Promise<{
  stdDev: number
  borderLuma: number
  width: number
  height: number
}> {
  const probe = await probeMedia(webpPath)
  const { stdout } = await execFileAsync(
    "ffmpeg",
    ["-v", "error", "-i", webpPath, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
    {
      encoding: "buffer",
      maxBuffer: 16 * 1024 * 1024,
      windowsHide: true,
    }
  )

  const buf = Buffer.isBuffer(stdout) ? stdout : Buffer.from(stdout)
  const width = probe.width
  const height = probe.height
  const pixels = width * height
  if (pixels === 0 || buf.length < pixels * 3) {
    return { stdDev: 0, borderLuma: 128, width, height }
  }

  let sum = 0
  let borderSum = 0
  let borderCount = 0
  const borderMargin = 8

  for (let y = 0; y < height; y++) {
    const isBorderY = y < borderMargin || y >= height - borderMargin
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 3
      const luma =
        0.299 * buf[idx] + 0.587 * buf[idx + 1] + 0.114 * buf[idx + 2]
      sum += luma
      if (isBorderY || x < borderMargin || x >= width - borderMargin) {
        borderSum += luma
        borderCount++
      }
    }
  }

  const mean = sum / pixels
  let varianceSum = 0
  for (let i = 0; i < pixels * 3; i += 3) {
    const luma = 0.299 * buf[i] + 0.587 * buf[i + 1] + 0.114 * buf[i + 2]
    const diff = luma - mean
    varianceSum += diff * diff
  }

  return {
    stdDev: Math.sqrt(varianceSum / pixels),
    borderLuma: borderCount > 0 ? borderSum / borderCount : mean,
    width,
    height,
  }
}

async function measureMotionPeakPixels(mp4Path: string): Promise<number> {
  // Sample 3 frames per second across the 4s clip (~12 frames) at full 640x400 RGB24.
  const { stdout } = await execFileAsync(
    "ffmpeg",
    [
      "-v",
      "error",
      "-i",
      mp4Path,
      "-vf",
      "fps=3",
      "-f",
      "rawvideo",
      "-pix_fmt",
      "rgb24",
      "-",
    ],
    {
      encoding: "buffer",
      maxBuffer: 32 * 1024 * 1024,
      windowsHide: true,
    }
  )

  const buf = Buffer.isBuffer(stdout) ? stdout : Buffer.from(stdout)
  const frameBytes = TARGET_WIDTH * TARGET_HEIGHT * 3
  const frameCount = Math.floor(buf.length / frameBytes)
  if (frameCount < 2) {
    return 0
  }

  let peakChanged = 0
  for (let f = 1; f < frameCount; f++) {
    const offset = f * frameBytes
    let changedVsFirst = 0
    for (let i = 0; i < frameBytes; i += 3) {
      const dr = Math.abs(buf[offset + i] - buf[i])
      const dg = Math.abs(buf[offset + i + 1] - buf[i + 1])
      const db = Math.abs(buf[offset + i + 2] - buf[i + 2])
      if (
        dr >= MOTION_RGB_THRESHOLD ||
        dg >= MOTION_RGB_THRESHOLD ||
        db >= MOTION_RGB_THRESHOLD
      ) {
        changedVsFirst++
      }
    }
    if (changedVsFirst > peakChanged) {
      peakChanged = changedVsFirst
    }
  }

  return peakChanged
}

async function encodeAndValidateClip(job: CaptureJob): Promise<AssetMetrics> {
  const {
    target,
    theme,
    rawVideoPath,
    trimStartSec,
    posterOffsetSec,
    stageDir,
  } = job
  const mp4Path = path.join(stageDir, `${theme}.mp4`)
  const webmPath = path.join(stageDir, `${theme}.webm`)
  const webpPath = path.join(stageDir, `${theme}.webp`)

  const trimArg = Math.max(0, trimStartSec).toFixed(3)
  const durationArg = CLIP_DURATION_SECONDS.toFixed(2)

  // Encode MP4 (H.264)
  await runFfmpeg([
    "-y",
    "-v",
    "error",
    "-ss",
    trimArg,
    "-t",
    durationArg,
    "-i",
    rawVideoPath,
    "-vf",
    `scale=${TARGET_WIDTH}:${TARGET_HEIGHT}:flags=lanczos`,
    "-r",
    String(TARGET_FPS),
    "-c:v",
    "libx264",
    "-pix_fmt",
    "yuv420p",
    "-crf",
    "25",
    "-preset",
    "fast",
    "-movflags",
    "+faststart",
    "-an",
    mp4Path,
  ])

  // If MP4 exceeds 800 KB budget, re-encode with tighter CRF while keeping 30fps
  if (fs.statSync(mp4Path).size > MAX_MP4_BYTES) {
    await runFfmpeg([
      "-y",
      "-v",
      "error",
      "-ss",
      trimArg,
      "-t",
      durationArg,
      "-i",
      rawVideoPath,
      "-vf",
      `scale=${TARGET_WIDTH}:${TARGET_HEIGHT}:flags=lanczos`,
      "-r",
      String(TARGET_FPS),
      "-c:v",
      "libx264",
      "-pix_fmt",
      "yuv420p",
      "-crf",
      "30",
      "-preset",
      "medium",
      "-movflags",
      "+faststart",
      "-an",
      mp4Path,
    ])
  }

  // Encode WebM (VP9)
  await runFfmpeg([
    "-y",
    "-v",
    "error",
    "-ss",
    trimArg,
    "-t",
    durationArg,
    "-i",
    rawVideoPath,
    "-vf",
    `scale=${TARGET_WIDTH}:${TARGET_HEIGHT}:flags=lanczos`,
    "-r",
    String(TARGET_FPS),
    "-c:v",
    "libvpx-vp9",
    "-crf",
    "34",
    "-b:v",
    "0",
    "-deadline",
    "realtime",
    "-cpu-used",
    "4",
    "-an",
    webmPath,
  ])

  const mp4Probe = await probeMedia(mp4Path)
  const webmProbe = await probeMedia(webmPath)

  const clampedPosterOffset = Math.min(
    Math.max(0.05, posterOffsetSec),
    Math.max(0.05, mp4Probe.duration - 0.1)
  )

  // Extract crisp WebP poster from encoded MP4
  await runFfmpeg([
    "-y",
    "-v",
    "error",
    "-ss",
    clampedPosterOffset.toFixed(2),
    "-i",
    mp4Path,
    "-frames:v",
    "1",
    "-c:v",
    "libwebp",
    "-q:v",
    "84",
    webpPath,
  ])

  const mp4Bytes = fs.statSync(mp4Path).size
  const webmBytes = fs.statSync(webmPath).size
  const webpBytes = fs.statSync(webpPath).size
  const poster = await analyzeWebpPoster(webpPath)
  const peakChangedPixels = target.isStatic
    ? 0
    : await measureMotionPeakPixels(mp4Path)

  // === HARD QUALITY GATES ===
  const errors: string[] = []

  if (mp4Probe.duration < MIN_CLIP_DURATION_SECONDS) {
    errors.push(
      `mp4 duration ${mp4Probe.duration.toFixed(2)}s < ${MIN_CLIP_DURATION_SECONDS}s`
    )
  }
  if (webmProbe.duration < MIN_CLIP_DURATION_SECONDS) {
    errors.push(
      `webm duration ${webmProbe.duration.toFixed(2)}s < ${MIN_CLIP_DURATION_SECONDS}s`
    )
  }
  if (mp4Probe.width !== TARGET_WIDTH || mp4Probe.height !== TARGET_HEIGHT) {
    errors.push(
      `mp4 dimensions ${mp4Probe.width}x${mp4Probe.height} != 640x400`
    )
  }
  if (webmProbe.width !== TARGET_WIDTH || webmProbe.height !== TARGET_HEIGHT) {
    errors.push(
      `webm dimensions ${webmProbe.width}x${webmProbe.height} != 640x400`
    )
  }
  if (poster.width !== TARGET_WIDTH || poster.height !== TARGET_HEIGHT) {
    errors.push(`webp dimensions ${poster.width}x${poster.height} != 640x400`)
  }
  if (mp4Probe.fps < 29 || mp4Probe.fps > 31) {
    errors.push(`mp4 fps ${mp4Probe.fps.toFixed(2)} outside 30fps target`)
  }
  if (mp4Bytes < MIN_ASSET_BYTES || webmBytes < MIN_ASSET_BYTES) {
    errors.push(`small video bytes (mp4=${mp4Bytes}, webm=${webmBytes})`)
  }
  if (poster.stdDev < 2.0) {
    errors.push(`blank poster (stddev=${poster.stdDev.toFixed(2)})`)
  }
  if (theme === "light" && poster.borderLuma < LIGHT_BORDER_MIN_LUMA) {
    errors.push(
      `light poster border too dark (luma=${poster.borderLuma.toFixed(1)} < ${LIGHT_BORDER_MIN_LUMA})`
    )
  }
  if (theme === "dark" && poster.borderLuma > DARK_BORDER_MAX_LUMA) {
    errors.push(
      `dark poster border too bright (luma=${poster.borderLuma.toFixed(1)} > ${DARK_BORDER_MAX_LUMA})`
    )
  }
  if (!target.isStatic) {
    const minMotion =
      MIN_MOTION_OVERRIDES[target.slug] ?? DEFAULT_MIN_MOTION_PIXELS
    if (peakChangedPixels < minMotion) {
      errors.push(
        `insufficient motion (${peakChangedPixels} changed pixels < ${minMotion})`
      )
    }
  }

  if (errors.length > 0) {
    throw new Error(
      `Quality gate failed for ${target.slug} (${theme}): ${errors.join("; ")}`
    )
  }

  return {
    mp4Bytes,
    webmBytes,
    webpBytes,
    mp4Duration: mp4Probe.duration,
    webmDuration: webmProbe.duration,
    width: mp4Probe.width,
    height: mp4Probe.height,
    fps: mp4Probe.fps,
    posterStdDev: poster.stdDev,
    posterBorderLuma: poster.borderLuma,
    peakChangedPixels,
    isStatic: target.isStatic,
  }
}

interface BoundingBox {
  x: number
  y: number
  width: number
  height: number
}

interface PlaywrightLocator {
  first(): PlaywrightLocator
  filter(options: { hasText: RegExp }): PlaywrightLocator
  count(): Promise<number>
  boundingBox(): Promise<BoundingBox | null>
  click(): Promise<void>
  isVisible(): Promise<boolean>
}

interface PlaywrightVideo {
  path(): Promise<string>
}

interface PlaywrightPage {
  addStyleTag(options: { content: string }): Promise<unknown>
  goto(
    url: string,
    options: { waitUntil: string; timeout: number }
  ): Promise<{ status(): number } | null>
  waitForSelector(
    selector: string,
    options: { timeout: number }
  ): Promise<unknown>
  waitForLoadState(state: string, options: { timeout: number }): Promise<void>
  waitForTimeout(ms: number): Promise<void>
  locator(selector: string): PlaywrightLocator
  evaluate<R, A = undefined>(fn: (arg: A) => R, arg?: A): Promise<R>
  video(): PlaywrightVideo | null
  mouse: {
    move(x: number, y: number, options?: { steps?: number }): Promise<void>
    click(x: number, y: number): Promise<void>
    down(): Promise<void>
    up(): Promise<void>
  }
  keyboard: {
    press(key: string): Promise<void>
  }
}

interface ScreencastFrame {
  data: string
  metadata: { timestamp: number }
  sessionId: number
}

interface PlaywrightCDPSession {
  on(
    event: "Page.screencastFrame",
    listener: (frame: ScreencastFrame) => void
  ): void
  send(method: string, params?: Record<string, unknown>): Promise<unknown>
}

interface PlaywrightContext {
  newCDPSession(page: PlaywrightPage): Promise<PlaywrightCDPSession>
  addInitScript<A>(fn: (arg: A) => void, arg: A): Promise<void>
  newPage(): Promise<PlaywrightPage>
  close(): Promise<void>
}

interface PlaywrightBrowser {
  newContext(options: Record<string, unknown>): Promise<PlaywrightContext>
  close(): Promise<void>
}

interface PlaywrightModule {
  chromium: {
    launch(options: Record<string, unknown>): Promise<PlaywrightBrowser>
  }
}

async function performInteractions(
  page: PlaywrightPage,
  slug: string,
  viewport: { width: number; height: number }
): Promise<void> {
  const cx = viewport.width / 2
  const cy = viewport.height / 2

  if (slug === "text-reveal") {
    const steps = 40
    for (let i = 0; i <= steps; i++) {
      const progress = i / steps
      await page.evaluate((p: number) => {
        const maxY = Math.max(
          0,
          document.documentElement.scrollHeight - window.innerHeight
        )
        window.scrollTo({
          top: maxY * p,
          behavior: "instant" as ScrollBehavior,
        })
      }, progress)
      await page.waitForTimeout(60)
    }
    // Hold completely revealed sentence ("...design.") cleanly
    await page.waitForTimeout(1800)
    return
  }

  if (slug === "scroll-progress") {
    const downSteps = 36
    for (let i = 0; i <= downSteps; i++) {
      const progress = i / downSteps
      await page.evaluate((p: number) => {
        const maxY = Math.max(
          0,
          document.documentElement.scrollHeight - window.innerHeight
        )
        window.scrollTo({
          top: maxY * p,
          behavior: "instant" as ScrollBehavior,
        })
      }, progress)
      await page.waitForTimeout(65)
    }
    await page.waitForTimeout(650)
    const upSteps = 18
    for (let i = 1; i <= upSteps; i++) {
      const progress = 1 - (i / upSteps) * 0.75
      await page.evaluate((p: number) => {
        const maxY = Math.max(
          0,
          document.documentElement.scrollHeight - window.innerHeight
        )
        window.scrollTo({
          top: maxY * p,
          behavior: "instant" as ScrollBehavior,
        })
      }, progress)
      await page.waitForTimeout(55)
    }
    await page.waitForTimeout(300)
    return
  }

  if (slug === "scroll-based-velocity") {
    const steps = 54
    for (let i = 0; i <= steps; i++) {
      const progress = i / steps
      await page.evaluate((p: number) => {
        const maxY = Math.max(
          0,
          document.documentElement.scrollHeight - window.innerHeight
        )
        window.scrollTo({
          top: maxY * p,
          behavior: "instant" as ScrollBehavior,
        })
      }, progress)
      await page.waitForTimeout(70)
    }
    await page.waitForTimeout(450)
    return
  }

  if (slug === "progressive-blur") {
    const steps = 44
    for (let i = 0; i <= steps; i++) {
      const progress = i / steps
      await page.evaluate((p: number) => {
        const scroller =
          document.querySelector("[data-radix-scroll-area-viewport]") ??
          document.querySelector("[data-slot='scroll-area-viewport']")
        if (scroller) {
          const maxY = scroller.scrollHeight - scroller.clientHeight
          scroller.scrollTop = maxY * p
        }
      }, progress)
      await page.waitForTimeout(72)
    }
    await page.waitForTimeout(900)
    return
  }

  if (slug === "animated-theme-toggler") {
    const btn = page.locator("button").first()
    // Keep initial theme completely settled for poster at t=0.25s
    await page.waitForTimeout(700)
    await btn.click()
    await page.waitForTimeout(1450)
    await btn.click()
    await page.waitForTimeout(1950)
    return
  }

  if (slug === "cool-mode") {
    const btn = page.locator("button").first()
    const box = await btn.boundingBox()
    if (!box) {
      throw new Error("cool-mode button boundingBox not found")
    }
    const bx = box.x + box.width / 2
    const by = box.y + box.height / 2
    await page.mouse.move(bx, by, { steps: 6 })
    await page.waitForTimeout(250)
    // Hold press for 750ms so CoolMode spawns a dense fountain of particles
    await page.mouse.down()
    await page.waitForTimeout(750)
    await page.mouse.up()
    await page.waitForTimeout(650)
    await page.mouse.down()
    await page.waitForTimeout(750)
    await page.mouse.up()
    await page.waitForTimeout(1750)
    return
  }

  if (slug === "file-tree") {
    // Keep root "src" expanded; toggle named child folders only
    await page.waitForTimeout(550)
    const childTargets = ["ui", "app", "ui", "app"]
    for (const folderName of childTargets) {
      const trigger = page
        .locator("button")
        .filter({ hasText: new RegExp(`^\\s*${folderName}\\s*$`) })
        .first()
      if (await trigger.count()) {
        await trigger.click()
      }
      await page.waitForTimeout(750)
    }
    await page.waitForTimeout(650)
    return
  }

  if (slug === "hero-video-dialog") {
    const playBtn = page
      .locator('button[aria-label="Play video"]:visible')
      .first()
    const box = await playBtn.boundingBox()
    if (!box) {
      throw new Error("hero-video-dialog play button not found")
    }
    // Keep closed thumbnail crisp at start for poster
    await page.waitForTimeout(450)
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, {
      steps: 10,
    })
    await page.waitForTimeout(300)
    await playBtn.click()
    // Keep dialog open showing animated video preview
    await page.waitForTimeout(1750)
    const closeBtn = page.locator('button[aria-label="Close video"]').first()
    if (await closeBtn.isVisible().catch(() => false)) {
      await closeBtn.click()
    } else {
      await page.keyboard.press("Escape")
    }
    await page.waitForTimeout(1550)
    return
  }

  if (slug === "kinetic-text") {
    const boxes: Array<{
      x: number
      y: number
      width: number
      height: number
    }> = await page.evaluate(() => {
      const stage = document.querySelector("[data-preview-stage]")
      if (!stage) {
        return []
      }
      const spans = Array.from(stage.querySelectorAll("span")).filter((el) => {
        const text = el.textContent?.trim() ?? ""
        return text.length === 1 && el.children.length === 0
      })
      return spans
        .map((el) => {
          const r = el.getBoundingClientRect()
          return { x: r.x, y: r.y, width: r.width, height: r.height }
        })
        .filter((r) => r.width > 2 && r.height > 2)
    })

    if (boxes.length === 0) {
      throw new Error("kinetic-text letter spans not found")
    }

    await page.mouse.move(boxes[0].x - 30, boxes[0].y + boxes[0].height / 2)
    await page.waitForTimeout(200)
    // Sweep left-to-right across actual letter bounds
    for (const b of boxes) {
      await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 6 })
      await page.waitForTimeout(115)
    }
    await page.waitForTimeout(250)
    // Sweep right-to-left back across actual letter bounds
    for (let i = boxes.length - 1; i >= 0; i--) {
      const b = boxes[i]
      await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 6 })
      await page.waitForTimeout(115)
    }
    await page.mouse.move(40, 40, { steps: 6 })
    await page.waitForTimeout(550)
    return
  }

  if (slug === "dock") {
    const icons: Array<{
      x: number
      y: number
      width: number
      height: number
    }> = await page.evaluate(() => {
      const links = Array.from(
        document.querySelectorAll("[data-preview-stage] a")
      )
      return links
        .map((el) => {
          const r = el.getBoundingClientRect()
          return { x: r.x, y: r.y, width: r.width, height: r.height }
        })
        .filter((r) => r.width > 4 && r.height > 4)
    })

    const indices = [0, 2, 4, 5].filter((i) => i < icons.length)
    await page.mouse.move(cx, cy - 160)
    await page.waitForTimeout(250)
    for (const idx of indices) {
      const b = icons[idx]
      await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, {
        steps: 10,
      })
      await page.waitForTimeout(680)
      // Pull off briefly so each tooltip closes cleanly before the next opens
      await page.mouse.move(b.x + b.width / 2, b.y - 90, { steps: 6 })
      await page.waitForTimeout(240)
    }
    await page.waitForTimeout(300)
    return
  }

  if (slug === "hyper-text") {
    const target = page.locator("[data-preview-stage] > div > *").first()
    const box = await target.boundingBox()
    const tx = box ? box.x + box.width / 2 : cx
    const ty = box ? box.y + box.height / 2 : cy
    // Start settled on "HOVER ME!"
    await page.mouse.move(30, 30)
    await page.waitForTimeout(450)
    // Hover to trigger scramble (duration 750ms)
    await page.mouse.move(tx, ty, { steps: 6 })
    await page.waitForTimeout(1000)
    await page.mouse.move(30, 30, { steps: 4 })
    await page.waitForTimeout(350)
    // Second scramble pass
    await page.mouse.move(tx, ty, { steps: 6 })
    await page.waitForTimeout(1050)
    await page.mouse.move(30, 30, { steps: 4 })
    // Hold completely settled "HOVER ME!" for end & poster
    await page.waitForTimeout(1300)
    return
  }

  if (slug === "text-3d-flip") {
    const target = page.locator("[data-preview-stage] > div > *").first()
    const box = await target.boundingBox()
    const tx = box ? box.x + box.width / 2 : cx
    const ty = box ? box.y + box.height / 2 : cy
    await page.mouse.move(30, 30)
    await page.waitForTimeout(450)
    await page.mouse.move(tx, ty, { steps: 8 })
    await page.waitForTimeout(1400)
    await page.mouse.move(30, 30, { steps: 8 })
    // Let flip return and settle completely before clip end & poster
    await page.waitForTimeout(2250)
    return
  }

  if (slug === "code-comparison") {
    const container = page.locator("[data-preview-stage] > div > *").first()
    const box = await container.boundingBox()
    const leftX = box ? box.x + box.width * 0.25 : cx - 180
    const rightX = box ? box.x + box.width * 0.75 : cx + 180
    const midY = box ? box.y + box.height * 0.55 : cy
    await page.mouse.move(leftX, midY, { steps: 8 })
    await page.waitForTimeout(1350)
    await page.mouse.move(rightX, midY, { steps: 16 })
    await page.waitForTimeout(1450)
    await page.mouse.move(leftX, midY, { steps: 16 })
    await page.waitForTimeout(1200)
    return
  }

  if (slug === "glare-hover") {
    const card = page.locator("[data-preview-stage] > div > *").first()
    const box = await card.boundingBox()
    const tx = box ? box.x + box.width / 2 : cx
    const ty = box ? box.y + box.height / 2 : cy
    await page.mouse.move(40, 40)
    await page.waitForTimeout(450)
    await page.mouse.move(tx, ty, { steps: 12 })
    await page.waitForTimeout(1050)
    await page.mouse.move(viewport.width - 40, viewport.height - 40, {
      steps: 10,
    })
    await page.waitForTimeout(650)
    await page.mouse.move(tx, ty, { steps: 12 })
    await page.waitForTimeout(1350)
    await page.mouse.move(40, 40, { steps: 10 })
    await page.waitForTimeout(550)
    return
  }

  if (slug === "comic-text") {
    await page.waitForTimeout(1800)
    await page.evaluate(() => window.__previewRemount?.())
    await page.waitForTimeout(2200)
    return
  }

  if (slug === "interactive-grid-pattern") {
    const waypoints: Array<[number, number]> = [
      [cx - 280, cy - 160],
      [cx - 120, cy - 70],
      [cx + 60, cy + 30],
      [cx + 260, cy + 140],
      [cx + 240, cy - 140],
      [cx + 40, cy - 30],
      [cx - 160, cy + 80],
      [cx - 260, cy + 140],
      [cx, cy],
    ]
    await page.mouse.move(waypoints[0][0], waypoints[0][1])
    for (let i = 1; i < waypoints.length; i++) {
      await page.mouse.move(waypoints[i][0], waypoints[i][1], { steps: 20 })
      await page.waitForTimeout(210)
    }
    await page.waitForTimeout(600)
    return
  }

  if (slug === "interactive-hover-button") {
    const btn = page.locator("button").first()
    const box = await btn.boundingBox()
    const bx = box ? box.x + box.width / 2 : cx
    const by = box ? box.y + box.height / 2 : cy
    // Start cleanly at rest
    await page.mouse.move(30, 30)
    await page.waitForTimeout(650)
    await page.mouse.move(bx, by, { steps: 10 })
    await page.waitForTimeout(1550)
    await page.mouse.move(30, 30, { steps: 10 })
    await page.waitForTimeout(1750)
    return
  }

  if (slug === "ripple-button") {
    const btn = page.locator("button").first()
    const box = await btn.boundingBox()
    if (!box) {
      throw new Error("ripple-button boundingBox not found")
    }
    const positions = [
      [box.x + box.width * 0.22, box.y + box.height * 0.5],
      [box.x + box.width * 0.78, box.y + box.height * 0.5],
      [box.x + box.width * 0.5, box.y + box.height * 0.5],
    ]
    await page.waitForTimeout(450)
    for (const [x, y] of positions) {
      await page.mouse.move(x, y, { steps: 6 })
      await page.mouse.click(x, y)
      await page.waitForTimeout(1150)
    }
    return
  }

  if (slug === "magic-card") {
    const card = page.locator("[data-preview-stage] > div > *").first()
    const box = await card.boundingBox()
    const x1 = box ? box.x + 28 : cx - 160
    const x2 = box ? box.x + box.width - 28 : cx + 160
    const y1 = box ? box.y + 28 : cy - 140
    const y2 = box ? box.y + box.height - 28 : cy + 140
    const waypoints: Array<[number, number]> = [
      [x1, y1],
      [x2, y1],
      [x2, y2],
      [x1, y2],
      [cx, cy],
      [x2, y1 + 40],
      [x1, y1],
    ]
    await page.mouse.move(waypoints[0][0], waypoints[0][1])
    for (let i = 1; i < waypoints.length; i++) {
      await page.mouse.move(waypoints[i][0], waypoints[i][1], { steps: 18 })
      await page.waitForTimeout(320)
    }
    await page.waitForTimeout(700)
    return
  }

  if (slug === "pointer") {
    for (let i = 0; i < 4; i++) {
      const panel = page.locator(`[data-pointer-panel="${i}"]`).first()
      const box = await panel.boundingBox()
      if (box) {
        const px = box.x + box.width / 2
        const py = box.y + box.height / 2
        await page.mouse.move(px - 35, py - 15, { steps: 10 })
        await page.waitForTimeout(280)
        await page.mouse.move(px + 35, py + 15, { steps: 12 })
        await page.waitForTimeout(420)
        await page.mouse.move(px, py - 20, { steps: 8 })
        await page.waitForTimeout(240)
      }
    }
    return
  }

  if (slug === "smooth-cursor") {
    const points: Array<[number, number]> = []
    const count = 48
    for (let i = 0; i <= count; i++) {
      const t = (i / count) * Math.PI * 2
      const x = cx + Math.sin(t) * 260
      const y = cy + Math.sin(t * 2) * 125
      points.push([x, y])
    }
    await page.mouse.move(points[0][0], points[0][1])
    for (let i = 1; i < points.length; i++) {
      await page.mouse.move(points[i][0], points[i][1], { steps: 3 })
      await page.waitForTimeout(78)
    }
    await page.waitForTimeout(300)
    return
  }

  if (slug === "confetti") {
    await page.mouse.move(40, 40)
    await page.waitForTimeout(250)
    await page.mouse.move(cx, cy, { steps: 10 })
    await page.waitForTimeout(1400)
    await page.mouse.move(40, 40, { steps: 6 })
    await page.waitForTimeout(300)
    await page.mouse.move(cx + 40, cy - 20, { steps: 10 })
    await page.waitForTimeout(1900)
    return
  }

  if (POINTER_SWEEP_COMPONENTS.has(slug)) {
    const waypoints: Array<[number, number]> = [
      [cx - 210, cy - 80],
      [cx - 80, cy - 20],
      [cx, cy],
      [cx + 120, cy + 40],
      [cx + 210, cy - 30],
      [cx + 60, cy + 90],
      [cx - 120, cy + 50],
      [cx, cy],
    ]
    await page.mouse.move(waypoints[0][0], waypoints[0][1])
    for (let i = 1; i < waypoints.length; i++) {
      const [x, y] = waypoints[i]
      await page.mouse.move(x, y, { steps: 14 })
      await page.waitForTimeout(300)
    }
    await page.waitForTimeout(700)
    return
  }

  if (slug === "iphone") {
    // Start the 4 s notification loop on the first frame of the clip.
    await page.evaluate(() => {
      for (const animation of document.getAnimations()) {
        animation.currentTime = 0
      }
    })
  }

  // Passive / auto-animated component: let it play smoothly across the full 4.0s clip
  await page.waitForTimeout(4200)
}

async function waitForPageAssets(page: PlaywrightPage): Promise<void> {
  await page
    .evaluate(async () => {
      await document.fonts.ready
      const imgs = Array.from(document.querySelectorAll("img"))
      await Promise.all(
        imgs.map((img) => {
          if (img.complete && img.naturalWidth > 0) {
            return Promise.resolve()
          }
          return new Promise<void>((resolve) => {
            const timer = setTimeout(resolve, 5000)
            img.addEventListener(
              "load",
              () => {
                clearTimeout(timer)
                resolve()
              },
              { once: true }
            )
            img.addEventListener(
              "error",
              () => {
                clearTimeout(timer)
                resolve()
              },
              { once: true }
            )
          })
        })
      )
      const videos = Array.from(document.querySelectorAll("video"))
      await Promise.all(
        videos.map((video) => {
          if (video.readyState >= 2) {
            return Promise.resolve()
          }
          return new Promise<void>((resolve) => {
            const timer = setTimeout(resolve, 6000)
            video.addEventListener(
              "loadeddata",
              () => {
                clearTimeout(timer)
                resolve()
              },
              { once: true }
            )
            video.addEventListener(
              "error",
              () => {
                clearTimeout(timer)
                resolve()
              },
              { once: true }
            )
          })
        })
      )
    })
    .catch(() => {})
}

async function captureSingleClip(
  browser: PlaywrightBrowser,
  baseUrl: string,
  target: ComponentTarget,
  theme: Theme,
  stageDir: string,
  extraWaitMs = 0
): Promise<CaptureJob> {
  const rawDir = path.join(stageDir, `_raw_${theme}_${Date.now()}`)
  fs.mkdirSync(rawDir, { recursive: true })

  const viewport = WIDE_VIEWPORT_COMPONENTS.has(target.slug)
    ? { width: 1080, height: 675 }
    : VIEWPORT

  const isArmed = ARMED_MOUNT_COMPONENTS.has(target.slug)
  const url = `${baseUrl}/preview/${encodeURIComponent(target.demoName)}?theme=${theme}${isArmed ? "&armed=1" : ""}`

  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: 1,
    colorScheme: theme,
    reducedMotion: "no-preference",
    recordVideo: {
      dir: rawDir,
      size: viewport,
    },
  })

  await context.addInitScript((activeTheme: string) => {
    try {
      localStorage.setItem("theme", activeTheme)
      document.documentElement.classList.remove("light", "dark")
      document.documentElement.classList.add(activeTheme)
      document.documentElement.style.colorScheme = activeTheme
      const style = document.createElement("style")
      style.textContent =
        "nextjs-portal, [data-nextjs-dialog-overlay], [data-nextjs-toast] { display: none !important; }"
      document.documentElement.appendChild(style)
    } catch {
      // ignore
    }
  }, theme)

  const page = await context.newPage()
  const video = page.video()

  let captureStartTs = 0
  let captureEndTs = 0
  let captureSucceeded = false

  try {
    const response = await page.goto(url, {
      waitUntil: "domcontentloaded",
      timeout: 30000,
    })
    if (!response || response.status() !== 200) {
      throw new Error(
        `Preview route ${url} returned HTTP ${response ? response.status() : "null"}`
      )
    }

    await page.waitForSelector("[data-preview-stage]", { timeout: 15000 })
    await page
      .waitForLoadState("networkidle", { timeout: 8000 })
      .catch(() => {})
    await waitForPageAssets(page)

    if (target.slug === "code-comparison") {
      // Wait for Shiki syntax highlighting to finish rendering
      await page.waitForSelector("pre code", { timeout: 8000 }).catch(() => {})
      await page.waitForTimeout(300)
    }

    if (target.slug === "hyper-text") {
      // Let initial mount scramble settle completely onto "HOVER ME!" before recording
      await page.waitForTimeout(1150)
    }

    if (extraWaitMs > 0) {
      await page.waitForTimeout(extraWaitMs)
    }

    if (isArmed) {
      // Allow the themed stage frame to stabilize in Playwright's video stream before mounting
      await page.waitForTimeout(450)
      captureStartTs = Date.now()
      await page.evaluate(() => {
        window.__previewMount?.()
      })
      await page.waitForSelector('[data-preview-armed="mounted"]', {
        timeout: 5000,
      })
      await performInteractions(page, target.slug, viewport)
    } else {
      await page.waitForTimeout(450)
      captureStartTs = Date.now()
      await performInteractions(page, target.slug, viewport)
    }

    // Record guaranteed tail buffer so trimmed 4.0s clip never runs short
    await page.waitForTimeout(
      TAIL_PAD_MS +
        Math.max(
          0,
          CLIP_DURATION_SECONDS * 1000 - (Date.now() - captureStartTs)
        )
    )
    captureEndTs = Date.now()
    captureSucceeded = true
  } finally {
    await context.close().catch(() => {})
    if (!captureSucceeded) {
      fs.rmSync(rawDir, { recursive: true, force: true })
    }
  }

  // Encoding happens strictly OUTSIDE finally so capture errors are never masked.
  const rawVideoPath = video ? await video.path() : null
  if (!rawVideoPath || !fs.existsSync(rawVideoPath)) {
    fs.rmSync(rawDir, { recursive: true, force: true })
    throw new Error(`No recorded video produced for ${target.slug} (${theme})`)
  }

  const rawProbe = await probeMedia(rawVideoPath)
  const captureElapsedSec = Math.max(
    0.1,
    (captureEndTs - captureStartTs) / 1000
  )
  // Align trim start relative to recorded video end and clamp so full 4.0s clip always fits.
  const maxTrimStart = Math.max(
    0,
    rawProbe.duration - CLIP_DURATION_SECONDS - 0.1
  )
  const trimStartSec = Math.min(
    Math.max(0, rawProbe.duration - captureElapsedSec),
    maxTrimStart
  )
  const posterOffsetSec = POSTER_OFFSET_OVERRIDES[target.slug] ?? 1.75

  return {
    target,
    theme,
    rawDir,
    rawVideoPath,
    trimStartSec,
    posterOffsetSec,
    stageDir,
  }
}

/** Films one button example, twice as large as in a normal clip. */
async function capturePressClip(
  browser: PlaywrightBrowser,
  baseUrl: string,
  target: ComponentTarget,
  theme: Theme,
  stageDir: string
): Promise<CaptureJob> {
  const url = `${baseUrl}/preview/${target.demoName}?theme=${theme}`
  const presses = PRESS_CLIPS[target.demoName]
  const rawDir = path.join(stageDir, `_raw_${theme}_${Date.now()}`)
  fs.mkdirSync(rawDir, { recursive: true })
  const context = await browser.newContext({
    viewport: PRESS_VIEWPORT,
    deviceScaleFactor: 2,
    colorScheme: theme,
    reducedMotion: "no-preference",
  })
  const frames: Array<{ file: string; time: number }> = []

  try {
    const page = await context.newPage()
    const response = await page.goto(url, {
      waitUntil: "domcontentloaded",
      timeout: 30000,
    })
    if (response?.status() !== 200) {
      throw new Error(`Preview route ${url} did not return HTTP 200`)
    }
    await page
      .waitForLoadState("networkidle", { timeout: 8000 })
      .catch(() => {})
    await waitForPageAssets(page)
    // The site dims pressed buttons at this width, but not on a desktop.
    await page.addStyleTag({
      content: "button:active { opacity: 1 !important }",
    })
    const box = await page
      .locator("[data-preview-stage] button")
      .first()
      .boundingBox()
    if (!box) {
      throw new Error(`No button found on ${url}`)
    }
    await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.55, {
      steps: 6,
    })
    await page.waitForTimeout(1200)

    const session = await context.newCDPSession(page)
    session.on("Page.screencastFrame", ({ data, metadata, sessionId }) => {
      const file = path.join(rawDir, `${frames.length}.png`)
      fs.writeFileSync(file, Buffer.from(data, "base64"))
      frames.push({ file, time: metadata.timestamp })
      session.send("Page.screencastFrameAck", { sessionId }).catch(() => {})
    })
    await session.send("Page.startScreencast", {
      format: "png",
      everyNthFrame: 1,
    })

    const startedAt = Date.now()
    const waitUntil = (seconds: number) =>
      page.waitForTimeout(Math.max(0, startedAt + seconds * 1000 - Date.now()))
    for (let press = 0; press < presses; press += 1) {
      await waitUntil(0.4 + (press * CLIP_DURATION_SECONDS) / presses)
      await page.mouse.down()
      await page.waitForTimeout(140)
      await page.mouse.up()
    }
    await waitUntil(CLIP_DURATION_SECONDS + 0.3)
    await session.send("Page.stopScreencast")
  } finally {
    await context.close().catch(() => {})
  }

  if (frames.length < 30) {
    throw new Error(`Only ${frames.length} frames captured on ${url}`)
  }
  const listPath = path.join(rawDir, "frames.txt")
  const lines = frames.map(({ file, time }, index) => {
    const next = frames[index + 1]?.time ?? time + 1
    return `file '${path.basename(file)}'\nduration ${Math.max(next - time, 0.001).toFixed(4)}`
  })
  fs.writeFileSync(listPath, lines.join("\n"))
  const rawVideoPath = path.join(rawDir, "shot.mkv")
  await runFfmpeg([
    "-y",
    "-v",
    "error",
    "-f",
    "concat",
    "-i",
    listPath,
    "-vf",
    `fps=${TARGET_FPS},tpad=stop=-1:stop_mode=clone,format=yuv444p`,
    "-t",
    (CLIP_DURATION_SECONDS + 0.2).toFixed(2),
    "-c:v",
    "libx264",
    "-qp",
    "0",
    rawVideoPath,
  ])

  return {
    target,
    theme,
    rawDir,
    rawVideoPath,
    trimStartSec: 0,
    posterOffsetSec: POSTER_OFFSET_OVERRIDES[target.slug] ?? 0.85,
    stageDir,
  }
}

class CloudflareMcpClient {
  private child: ChildProcess
  private nextId = 1
  private buffer = ""
  private config: R2UploadConfig
  private pending = new Map<
    number,
    { resolve: (val: unknown) => void; reject: (err: Error) => void }
  >()

  constructor(config: R2UploadConfig) {
    this.config = config
    const windows = process.platform === "win32"
    // mcp-remote drops the saved sign-in when the callback port changes, so
    // use the same port as the shared MCP config.
    const command = windows ? "cmd.exe" : "npx"
    const args = windows
      ? [
          "/d",
          "/c",
          'npx.cmd -y mcp-remote@0.15.2 "%R2_MCP_URL%" 33516 --auth-timeout 30',
        ]
      : [
          "-y",
          "mcp-remote@0.15.2",
          config.mcpUrl,
          "33516",
          "--auth-timeout",
          "30",
        ]
    this.child = spawn(command, args, {
      env: { ...process.env, R2_MCP_URL: config.mcpUrl },
      stdio: ["pipe", "pipe", "pipe"],
      windowsHide: true,
      windowsVerbatimArguments: windows,
    })
    const rejectPending = (error: Error) => {
      for (const waiter of this.pending.values()) waiter.reject(error)
      this.pending.clear()
    }
    this.child.once("error", rejectPending)
    this.child.once("close", () =>
      rejectPending(new Error("MCP connection closed"))
    )
    this.child.stdout?.on("data", (chunk: Buffer) => {
      this.buffer += chunk.toString("utf8")
      const lines = this.buffer.split(/\r?\n/)
      this.buffer = lines.pop() ?? ""
      for (const line of lines) {
        const trimmed = line.trim()
        if (!trimmed) {
          continue
        }
        try {
          const msg = JSON.parse(trimmed) as {
            id?: number
            result?: unknown
            error?: { message?: string }
          }
          if (typeof msg.id === "number") {
            const waiter = this.pending.get(msg.id)
            if (waiter) {
              this.pending.delete(msg.id)
              if (msg.error) {
                waiter.reject(
                  new Error(msg.error.message ?? JSON.stringify(msg.error))
                )
              } else {
                waiter.resolve(msg.result)
              }
            }
          }
        } catch {
          // ignore non-JSON log lines
        }
      }
    })

    this.child.stderr?.on("data", () => {
      // suppress verbose mcp-remote stderr logs
    })
  }

  private request(method: string, params: unknown): Promise<unknown> {
    const id = this.nextId++
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id)
        reject(new Error(`MCP request timed out: ${method}`))
      }, 120_000)

      this.pending.set(id, {
        resolve: (val) => {
          clearTimeout(timer)
          resolve(val)
        },
        reject: (err) => {
          clearTimeout(timer)
          reject(err)
        },
      })

      this.child.stdin?.write(
        `${JSON.stringify({ jsonrpc: "2.0", id, method, params })}\n`
      )
    })
  }

  async connect(): Promise<void> {
    await this.request("initialize", {
      protocolVersion: "2024-11-05",
      capabilities: {},
      clientInfo: { name: "magicui-preview-recorder", version: "2.0.0" },
    })
    this.child.stdin?.write(
      `${JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" })}\n`
    )
  }

  async uploadBatch(
    items: Array<{ key: string; contentType: string; filePath: string }>
  ): Promise<void> {
    const chunks: Array<typeof items> = []
    let current: typeof items = []
    let currentBytes = 0

    for (const item of items) {
      const size = fs.statSync(item.filePath).size
      if (current.length > 0 && currentBytes + size > 700 * 1024) {
        chunks.push(current)
        current = []
        currentBytes = 0
      }
      current.push(item)
      currentBytes += size
    }
    if (current.length > 0) {
      chunks.push(current)
    }

    for (const chunk of chunks) {
      const payload = chunk.map((item) => ({
        key: item.key,
        contentType: item.contentType,
        b64: fs.readFileSync(item.filePath).toString("base64"),
      }))

      const code = `async () => {
  const files = ${JSON.stringify(payload)};
  return Promise.all(files.map(async (f) => {
    const bin = atob(f.b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const encodedPath = f.key.split("/").map(encodeURIComponent).join("/");
    const response = await cloudflare.request({
      method: "PUT",
      path: \`/accounts/\${accountId}/r2/buckets/${this.config.bucket}/objects/\${encodedPath}\`,
      headers: {
        "Content-Type": f.contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
      body: bytes,
    });
    if (!response.success) throw new Error("Failed to upload " + f.key);
    return { key: f.key, bytes: bytes.length };
  }));
}`

      const result = (await this.request("tools/call", {
        name: "cloudflare_execute",
        arguments: {
          account_id: this.config.accountId,
          code,
        },
      })) as { isError?: boolean; content?: Array<{ text?: string }> }

      if (result?.isError) {
        const msg =
          result.content?.map((c) => c.text).join("\n") ??
          JSON.stringify(result)
        throw new Error(`R2 upload failed: ${msg}`)
      }
    }
  }

  close(): void {
    this.child.kill()
  }
}

const REQUIRED_ASSET_SPECS: ReadonlyArray<{
  file: string
  contentType: string
}> = [
  { file: "light.mp4", contentType: "video/mp4" },
  { file: "light.webm", contentType: "video/webm" },
  { file: "light.webp", contentType: "image/webp" },
  { file: "dark.mp4", contentType: "video/mp4" },
  { file: "dark.webm", contentType: "video/webm" },
  { file: "dark.webp", contentType: "image/webp" },
]

function getComponentUploadItems(
  slug: string,
  componentOutDir: string,
  prefix: string
) {
  return REQUIRED_ASSET_SPECS.map((s) => ({
    key: `${prefix}/${slug}/${s.file}`,
    contentType: s.contentType,
    filePath: path.join(componentOutDir, s.file),
  }))
}

function hasAllValidatedAssets(componentOutDir: string): boolean {
  const markerPath = path.join(componentOutDir, ".validated.json")
  if (!fs.existsSync(markerPath)) {
    return false
  }
  return REQUIRED_ASSET_SPECS.every((s) => {
    const p = path.join(componentOutDir, s.file)
    return (
      fs.existsSync(p) &&
      fs.statSync(p).size >=
        (s.contentType === "image/webp" ? 1 : MIN_ASSET_BYTES)
    )
  })
}

function promoteStagedComponent(
  stageDir: string,
  finalDir: string,
  report: RecordingReport
): void {
  fs.mkdirSync(finalDir, { recursive: true })
  for (const spec of REQUIRED_ASSET_SPECS) {
    const src = path.join(stageDir, spec.file)
    const dest = path.join(finalDir, spec.file)
    fs.copyFileSync(src, dest)
  }
  fs.writeFileSync(
    path.join(finalDir, ".validated.json"),
    JSON.stringify(report, null, 2)
  )
}

async function main() {
  const options = parseArgs(process.argv.slice(2))
  const wwwRoot = path.resolve(import.meta.dirname, "..")
  const allTargets = discoverComponents(wwwRoot)
  const targets = options.only
    ? allTargets.filter((t) => options.only?.has(t.slug))
    : allTargets

  if (targets.length === 0) {
    throw new Error("No matching components found.")
  }

  fs.mkdirSync(options.outDir, { recursive: true })
  const stagingRoot = path.join(options.outDir, `_staging_${Date.now()}`)
  console.log(
    `Discovered ${allTargets.length} components; processing ${targets.length} -> ${options.outDir} (upload=${options.upload})`
  )

  const reports: RecordingReport[] = []
  const validatedSlugs = new Set<string>()
  const failed: Array<{ slug: string; error: string }> = []

  if (!options.uploadOnly) {
    fs.mkdirSync(stagingRoot, { recursive: true })

    const activeTargets: ComponentTarget[] = []
    for (const target of targets) {
      const finalDir = path.join(options.outDir, target.slug)
      if (options.skipExisting && hasAllValidatedAssets(finalDir)) {
        validatedSlugs.add(target.slug)
        console.log(`SKIP ${target.slug} (validated assets exist)`)
      } else {
        activeTargets.push(target)
      }
    }

    if (activeTargets.length > 0) {
      const playwright = await loadPlaywright()
      const browserPath = findBrowserExecutable()
      const browser = await playwright.chromium.launch({
        ...(browserPath ? { executablePath: browserPath } : {}),
        headless: true,
        args: [
          "--enable-webgl",
          "--use-gl=angle",
          "--ignore-gpu-blocklist",
          "--disable-gpu-sandbox",
          "--autoplay-policy=no-user-gesture-required",
        ],
      })

      // Phase 1: Dedicated Playwright capture queue (no synchronous FFmpeg blocking!)
      const capturedPairs = new Map<
        string,
        {
          target: ComponentTarget
          stageDir: string
          light: CaptureJob
          dark: CaptureJob
        }
      >()

      let captureIndex = 0
      const captureWorker = async () => {
        while (captureIndex < activeTargets.length) {
          const i = captureIndex++
          const target = activeTargets[i]
          const stageDir = path.join(stagingRoot, target.slug)
          fs.mkdirSync(stageDir, { recursive: true })

          try {
            const capture = PRESS_CLIPS[target.demoName]
              ? capturePressClip
              : captureSingleClip
            const lightJob = await capture(
              browser,
              options.baseUrl,
              target,
              "light",
              stageDir
            )
            const darkJob = await capture(
              browser,
              options.baseUrl,
              target,
              "dark",
              stageDir
            )
            capturedPairs.set(target.slug, {
              target,
              stageDir,
              light: lightJob,
              dark: darkJob,
            })
            console.log(
              `[capture ${i + 1}/${activeTargets.length}] CAPTURED ${target.slug} (trim L=${lightJob.trimStartSec.toFixed(2)}s D=${darkJob.trimStartSec.toFixed(2)}s)`
            )
          } catch (err) {
            const message = err instanceof Error ? err.message : String(err)
            failed.push({ slug: target.slug, error: `capture: ${message}` })
            fs.rmSync(stageDir, { recursive: true, force: true })
            console.error(
              `[capture ${i + 1}/${activeTargets.length}] FAIL ${target.slug}: ${message}`
            )
          }
        }
      }

      await Promise.all(
        Array.from(
          {
            length: Math.min(options.captureConcurrency, activeTargets.length),
          },
          () => captureWorker()
        )
      )
      await browser.close()

      // Phase 2: Dedicated async FFmpeg encoding + quality-gate verification queue
      const encodeList = Array.from(capturedPairs.values())
      let encodeIndex = 0
      const encodeWorker = async () => {
        while (encodeIndex < encodeList.length) {
          const i = encodeIndex++
          const entry = encodeList[i]
          const { target, stageDir, light: lightJob, dark: darkJob } = entry

          try {
            const lightMetrics = await encodeAndValidateClip(lightJob)
            const darkMetrics = await encodeAndValidateClip(darkJob)

            const warnings: string[] = []
            if (lightMetrics.mp4Bytes > MAX_MP4_BYTES) {
              warnings.push(`light mp4 over 800KB (${lightMetrics.mp4Bytes})`)
            }
            if (darkMetrics.mp4Bytes > MAX_MP4_BYTES) {
              warnings.push(`dark mp4 over 800KB (${darkMetrics.mp4Bytes})`)
            }

            const report: RecordingReport = {
              slug: target.slug,
              demoName: target.demoName,
              isStatic: target.isStatic,
              light: lightMetrics,
              dark: darkMetrics,
              warnings,
            }

            promoteStagedComponent(
              stageDir,
              path.join(options.outDir, target.slug),
              report
            )
            reports.push(report)
            validatedSlugs.add(target.slug)

            const motionTag = target.isStatic
              ? "static"
              : `motion L=${lightMetrics.peakChangedPixels}px D=${darkMetrics.peakChangedPixels}px`
            console.log(
              `[encode ${i + 1}/${encodeList.length}] OK ${target.slug} | dur L=${lightMetrics.mp4Duration.toFixed(2)}s D=${darkMetrics.mp4Duration.toFixed(2)}s | luma L=${lightMetrics.posterBorderLuma.toFixed(0)} D=${darkMetrics.posterBorderLuma.toFixed(0)} | ${motionTag}`
            )
          } catch (err) {
            const message = err instanceof Error ? err.message : String(err)
            failed.push({ slug: target.slug, error: message })
            console.error(
              `[encode ${i + 1}/${encodeList.length}] FAIL ${target.slug}: ${message}`
            )
          } finally {
            fs.rmSync(lightJob.rawDir, { recursive: true, force: true })
            fs.rmSync(darkJob.rawDir, { recursive: true, force: true })
            fs.rmSync(stageDir, { recursive: true, force: true })
          }
        }
      }

      await Promise.all(
        Array.from(
          { length: Math.min(options.encodeConcurrency, encodeList.length) },
          () => encodeWorker()
        )
      )
    }

    fs.rmSync(stagingRoot, { recursive: true, force: true })
  } else {
    for (const target of targets) {
      if (hasAllValidatedAssets(path.join(options.outDir, target.slug))) {
        validatedSlugs.add(target.slug)
      } else {
        failed.push({
          slug: target.slug,
          error: "Missing validated local assets (.validated.json + 6 files)",
        })
      }
    }
  }

  const reportPath = path.join(
    options.outDir,
    options.uploadOnly ? "upload-validation.json" : "recording-report.json"
  )
  fs.writeFileSync(
    reportPath,
    JSON.stringify(
      { recordedAt: new Date().toISOString(), reports, failed },
      null,
      2
    )
  )

  if (failed.length > 0) {
    console.error(`Aborting with ${failed.length} failed component(s):`, failed)
    process.exitCode = 1
    return
  }

  if (options.upload) {
    const r2Config = getR2UploadConfig()
    const uploadTargets = targets.filter(
      (t) =>
        validatedSlugs.has(t.slug) &&
        hasAllValidatedAssets(path.join(options.outDir, t.slug))
    )

    if (uploadTargets.length !== targets.length) {
      throw new Error(
        "Some requested previews are missing or unvalidated. Record them before uploading."
      )
    }

    console.log(
      `Uploading ${uploadTargets.length} validated components (${uploadTargets.length * 6} files) to R2 bucket "${r2Config.bucket}"...`
    )
    const mcp = new CloudflareMcpClient(r2Config)
    try {
      await mcp.connect()
      for (let i = 0; i < uploadTargets.length; i++) {
        const target = uploadTargets[i]
        const prefix = r2Config.prefix || getComponentPreviewPrefix(target.slug)
        const items = getComponentUploadItems(
          target.slug,
          path.join(options.outDir, target.slug),
          prefix
        )
        let uploaded = false
        for (let attempt = 1; attempt <= 3 && !uploaded; attempt++) {
          try {
            await mcp.uploadBatch(items)
            uploaded = true
          } catch (err) {
            if (attempt === 3) {
              throw err
            }
            console.warn(
              `Retry ${attempt} uploading ${target.slug}: ${err instanceof Error ? err.message : String(err)}`
            )
            await new Promise((r) => setTimeout(r, 1500 * attempt))
          }
        }
        console.log(
          `[upload ${i + 1}/${uploadTargets.length}] ${r2Config.cdnBase}/${prefix}/${target.slug}/{light,dark}.{mp4,webm,webp}`
        )
      }
    } finally {
      mcp.close()
    }
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
