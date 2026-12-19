import { spawn, spawnSync, type ChildProcess } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { pathToFileURL } from "node:url"

const ACCOUNT_ID = "48c3fd64bd5eda64e64bbea4436fe23e"
const R2_BUCKET = "magicui"
const R2_PREFIX = "components/v1"
const CDN_BASE = "https://cdn.magicui.design"
const DEFAULT_BASE_URL = "http://127.0.0.1:3010"
const VIEWPORT = { width: 960, height: 600 }
const CLIP_DURATION_SECONDS = 3.6
const MAX_MP4_BYTES = 800 * 1024
const MIN_ASSET_BYTES = 2 * 1024

type Theme = "light" | "dark"

interface ComponentTarget {
  slug: string
  demoName: string
}

interface CliOptions {
  only: Set<string> | null
  skipExisting: boolean
  noUpload: boolean
  uploadOnly: boolean
  concurrency: number
  baseUrl: string
  outDir: string
}

interface AssetMetrics {
  mp4Bytes: number
  webmBytes: number
  webpBytes: number
  posterStdDev: number
}

interface RecordingReport {
  slug: string
  demoName: string
  light: AssetMetrics
  dark: AssetMetrics
  warnings: string[]
}

const POINTER_SWEEP_COMPONENTS = new Set([
  "magic-card",
  "lens",
  "pointer",
  "smooth-cursor",
  "glare-hover",
  "dock",
  "interactive-grid-pattern",
  "dither",
  "backlight",
  "interactive-hover-button",
  "shimmer-button",
  "shiny-button",
  "rainbow-button",
  "pulsating-button",
  "hyper-text",
  "text-3d-flip",
  "neon-gradient-card",
  "border-beam",
  "shine-border",
  "code-comparison",
  "icon-cloud",
  "globe",
])

const CLICK_COMPONENTS = new Set([
  "confetti",
  "ripple-button",
  "animated-theme-toggler",
  "file-tree",
  "hero-video-dialog",
  "cool-mode",
])

const WINDOW_SCROLL_COMPONENTS = new Set([
  "scroll-progress",
  "scroll-based-velocity",
  "text-reveal",
])

const INNER_SCROLL_COMPONENTS = new Set(["progressive-blur"])

const MOUNT_ANIMATED_COMPONENTS = new Set([
  "animated-circular-progress-bar",
  "animated-list",
  "blur-fade",
  "dia-text-reveal",
  "highlighter",
  "hyper-text",
  "number-ticker",
  "pixel-image",
  "terminal",
  "text-animate",
  "typing-animation",
])

const WIDE_VIEWPORT_COMPONENTS = new Set(["bento-grid"])

const EARLY_POSTER_COMPONENTS = new Set(["animated-theme-toggler"])

const LATE_POSTER_COMPONENTS = new Set([
  "animated-circular-progress-bar",
  "animated-list",
  "blur-fade",
  "dia-text-reveal",
  "highlighter",
  "number-ticker",
  "pixel-image",
  "scroll-progress",
  "terminal",
  "text-animate",
  "text-reveal",
  "typing-animation",
])

function parseArgs(argv: string[]): CliOptions {
  let only: Set<string> | null = null
  let skipExisting = false
  let noUpload = false
  let uploadOnly = false
  let concurrency = 4
  let baseUrl = DEFAULT_BASE_URL
  let outDir = path.join(os.tmpdir(), "mui-previews")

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
    } else if (arg === "--no-upload") {
      noUpload = true
    } else if (arg === "--upload-only") {
      uploadOnly = true
    } else if (arg.startsWith("--concurrency=")) {
      const parsed = Number.parseInt(arg.slice("--concurrency=".length), 10)
      if (Number.isFinite(parsed) && parsed > 0) {
        concurrency = parsed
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
    noUpload,
    uploadOnly,
    concurrency,
    baseUrl,
    outDir,
  }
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
    const demoName = match?.[1] ?? `${slug}-demo`
    targets.push({ slug, demoName })
  }

  return targets
}

function findEdgeExecutable(): string {
  const candidates = [
    process.env.EDGE_PATH,
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    "/usr/bin/microsoft-edge",
    "/usr/bin/chromium",
  ].filter((p): p is string => Boolean(p))

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate
    }
  }

  throw new Error(
    "Could not locate Microsoft Edge or Chromium executable. Set EDGE_PATH."
  )
}

async function loadPlaywright() {
  const candidates = [
    process.env.PLAYWRIGHT_MODULE,
    path.join(
      os.tmpdir(),
      "mui-recorder",
      "node_modules",
      "playwright-core",
      "index.js"
    ),
  ].filter((p): p is string => Boolean(p))

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      const mod = await import(pathToFileURL(candidate).href)
      return mod.default ?? mod
    }
  }

  throw new Error(
    "playwright-core not found. Install it in %TEMP%\\mui-recorder or set PLAYWRIGHT_MODULE."
  )
}

function runFfmpeg(args: string[]): void {
  const res = spawnSync("ffmpeg", args, {
    encoding: "utf8",
    windowsHide: true,
  })
  if (res.status !== 0) {
    throw new Error(
      `ffmpeg failed (${res.status}): ${res.stderr?.slice(-600) ?? ""}`
    )
  }
}

function computeWebpStdDev(webpPath: string): number {
  const res = spawnSync(
    "ffmpeg",
    ["-v", "error", "-i", webpPath, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
    {
      maxBuffer: 16 * 1024 * 1024,
      windowsHide: true,
    }
  )

  if (res.status !== 0 || !res.stdout || res.stdout.length === 0) {
    return 0
  }

  const buf = res.stdout
  const count = buf.length
  let sum = 0
  for (let i = 0; i < count; i += 3) {
    // Perceived luminance
    const y = 0.299 * buf[i] + 0.587 * buf[i + 1] + 0.114 * buf[i + 2]
    sum += y
  }
  const pixels = count / 3
  const mean = sum / pixels

  let varianceSum = 0
  for (let i = 0; i < count; i += 3) {
    const y = 0.299 * buf[i] + 0.587 * buf[i + 1] + 0.114 * buf[i + 2]
    const diff = y - mean
    varianceSum += diff * diff
  }

  return Math.sqrt(varianceSum / pixels)
}

function encodeClip(
  rawVideoPath: string,
  outDir: string,
  theme: Theme,
  trimStartSec: number,
  posterOffsetSec: number
): AssetMetrics {
  const mp4Path = path.join(outDir, `${theme}.mp4`)
  const webmPath = path.join(outDir, `${theme}.webm`)
  const webpPath = path.join(outDir, `${theme}.webp`)

  const trimArg = Math.max(0, trimStartSec).toFixed(3)
  const durationArg = CLIP_DURATION_SECONDS.toFixed(2)

  // Encode MP4 (H.264)
  runFfmpeg([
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
    "scale=640:400:flags=lanczos",
    "-r",
    "30",
    "-c:v",
    "libx264",
    "-pix_fmt",
    "yuv420p",
    "-crf",
    "26",
    "-preset",
    "fast",
    "-movflags",
    "+faststart",
    "-an",
    mp4Path,
  ])

  // If MP4 exceeds 800 KB budget, re-encode with tighter CRF
  if (fs.statSync(mp4Path).size > MAX_MP4_BYTES) {
    runFfmpeg([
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
      "scale=640:400:flags=lanczos",
      "-r",
      "24",
      "-c:v",
      "libx264",
      "-pix_fmt",
      "yuv420p",
      "-crf",
      "31",
      "-preset",
      "medium",
      "-movflags",
      "+faststart",
      "-an",
      mp4Path,
    ])
  }

  // Encode WebM (VP9)
  runFfmpeg([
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
    "scale=640:400:flags=lanczos",
    "-r",
    "30",
    "-c:v",
    "libvpx-vp9",
    "-crf",
    "35",
    "-b:v",
    "0",
    "-deadline",
    "realtime",
    "-cpu-used",
    "4",
    "-an",
    webmPath,
  ])

  // Extract crisp WebP poster from encoded MP4
  runFfmpeg([
    "-y",
    "-v",
    "error",
    "-ss",
    posterOffsetSec.toFixed(2),
    "-i",
    mp4Path,
    "-frames:v",
    "1",
    "-c:v",
    "libwebp",
    "-q:v",
    "82",
    webpPath,
  ])

  const mp4Bytes = fs.statSync(mp4Path).size
  const webmBytes = fs.statSync(webmPath).size
  const webpBytes = fs.statSync(webpPath).size
  const posterStdDev = computeWebpStdDev(webpPath)

  return { mp4Bytes, webmBytes, webpBytes, posterStdDev }
}

async function performInteractions(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  page: any,
  slug: string
): Promise<void> {
  const cx = VIEWPORT.width / 2
  const cy = VIEWPORT.height / 2

  if (WINDOW_SCROLL_COMPONENTS.has(slug)) {
    const steps = 48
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
      await page.waitForTimeout(65)
    }
    await page.waitForTimeout(450)
    return
  }

  if (INNER_SCROLL_COMPONENTS.has(slug)) {
    const steps = 40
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
      await page.waitForTimeout(75)
    }
    await page.waitForTimeout(450)
    return
  }

  if (CLICK_COMPONENTS.has(slug)) {
    if (slug === "confetti") {
      await page.mouse.move(40, 40)
      await page.waitForTimeout(250)
      await page.mouse.move(cx, cy, { steps: 10 })
      await page.waitForTimeout(1100)
      await page.mouse.move(40, 40, { steps: 6 })
      await page.waitForTimeout(300)
      await page.mouse.move(cx + 40, cy - 20, { steps: 10 })
      await page.waitForTimeout(1800)
      return
    }

    if (slug === "animated-theme-toggler") {
      const btn = page.locator("button").first()
      await page.waitForTimeout(700)
      if (await btn.count()) {
        await btn.click()
        await page.waitForTimeout(1400)
        await btn.click()
        await page.waitForTimeout(1400)
      } else {
        await page.waitForTimeout(2800)
      }
      return
    }

    if (slug === "ripple-button" || slug === "cool-mode") {
      const btn = page.locator("button").first()
      await page.waitForTimeout(500)
      if (await btn.count()) {
        const box = await btn.boundingBox()
        if (box) {
          await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, {
            steps: 8,
          })
          await btn.click()
          await page.waitForTimeout(1100)
          await btn.click()
          await page.waitForTimeout(1100)
          await btn.click()
          await page.waitForTimeout(900)
          return
        }
      }
    }

    if (slug === "file-tree") {
      const triggers = page.locator("button")
      const count = await triggers.count()
      await page.waitForTimeout(500)
      for (let i = 0; i < Math.min(count, 3); i++) {
        await triggers
          .nth(i)
          .click()
          .catch(() => {})
        await page.waitForTimeout(800)
      }
      await page.waitForTimeout(900)
      return
    }

    if (slug === "hero-video-dialog") {
      await page.mouse.move(cx - 120, cy + 80)
      await page.waitForTimeout(400)
      await page.mouse.move(cx, cy, { steps: 20 })
      await page.waitForTimeout(1600)
      await page.mouse.move(cx + 180, cy - 100, { steps: 16 })
      await page.waitForTimeout(1400)
      return
    }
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
      await page.waitForTimeout(260)
    }
    await page.waitForTimeout(600)
    return
  }

  // Passive / auto-animated component: let it play smoothly
  await page.waitForTimeout(3900)
}

async function waitForPageAssets(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  page: any
): Promise<void> {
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
            const timer = setTimeout(resolve, 4000)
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
            const timer = setTimeout(resolve, 4000)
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

async function recordSingleClip(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  browser: any,
  baseUrl: string,
  target: ComponentTarget,
  theme: Theme,
  componentOutDir: string,
  extraWaitMs = 0
): Promise<AssetMetrics> {
  const rawDir = path.join(componentOutDir, `_raw_${theme}_${Date.now()}`)
  fs.mkdirSync(rawDir, { recursive: true })

  const viewport = WIDE_VIEWPORT_COMPONENTS.has(target.slug)
    ? { width: 1200, height: 750 }
    : VIEWPORT

  const contextStart = Date.now()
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
  const url = `${baseUrl}/preview/${encodeURIComponent(target.demoName)}?theme=${theme}`

  let readyTimestamp = Date.now()

  try {
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 })
    await page
      .waitForLoadState("networkidle", { timeout: 8000 })
      .catch(() => {})
    await waitForPageAssets(page)

    if (MOUNT_ANIMATED_COMPONENTS.has(target.slug)) {
      // Warm cache done; reload cleanly so mount entrance animation plays right inside the clip
      await page.waitForTimeout(150)
      readyTimestamp = Date.now()
      await page.reload({ waitUntil: "domcontentloaded", timeout: 20000 })
      await waitForPageAssets(page)
      if (extraWaitMs > 0) {
        await page.waitForTimeout(extraWaitMs)
      }
      await performInteractions(page, target.slug)
    } else {
      await page.waitForTimeout(350 + extraWaitMs)
      readyTimestamp = Date.now()
      await performInteractions(page, target.slug)
    }
  } finally {
    const video = page.video()
    await context.close()

    const rawVideoPath = video ? await video.path() : null
    if (!rawVideoPath || !fs.existsSync(rawVideoPath)) {
      fs.rmSync(rawDir, { recursive: true, force: true })
      throw new Error(
        `No recorded video produced for ${target.slug} (${theme})`
      )
    }

    const trimStartSec = Math.max(0, (readyTimestamp - contextStart) / 1000)
    const posterOffsetSec = EARLY_POSTER_COMPONENTS.has(target.slug)
      ? 0.25
      : LATE_POSTER_COMPONENTS.has(target.slug)
        ? 2.4
        : 1.6

    try {
      return encodeClip(
        rawVideoPath,
        componentOutDir,
        theme,
        trimStartSec,
        posterOffsetSec
      )
    } finally {
      fs.rmSync(rawDir, { recursive: true, force: true })
    }
  }
}

class CloudflareMcpClient {
  private child: ChildProcess
  private nextId = 1
  private buffer = ""
  private pending = new Map<
    number,
    { resolve: (val: unknown) => void; reject: (err: Error) => void }
  >()

  constructor() {
    const cmd = process.platform === "win32" ? "npx.cmd" : "npx"
    this.child = spawn(
      cmd,
      [
        "-y",
        "mcp-remote@0.15.2",
        "https://mcp.dillion.io/mcp",
        "33410",
        "--auth-timeout",
        "30",
      ],
      {
        stdio: ["pipe", "pipe", "pipe"],
        shell: process.platform === "win32",
        windowsHide: true,
      }
    )

    this.child.stdout?.on("data", (chunk: Buffer) => {
      this.buffer += chunk.toString("utf8")
      const lines = this.buffer.split(/\r?\n/)
      this.buffer = lines.pop() ?? ""
      for (const line of lines) {
        const trimmed = line.trim()
        if (!trimmed) continue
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
      }, 120000)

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
      clientInfo: { name: "magicui-preview-recorder", version: "1.0.0" },
    })
    this.child.stdin?.write(
      `${JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" })}\n`
    )
  }

  async uploadBatch(
    items: Array<{ key: string; contentType: string; filePath: string }>
  ): Promise<void> {
    // Split into chunks keeping total raw payload <= ~700 KB per MCP call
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
  const results = [];
  for (const f of files) {
    const bin = atob(f.b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const encodedPath = f.key.split("/").map(encodeURIComponent).join("/");
    await cloudflare.request({
      method: "PUT",
      path: \`/accounts/\${accountId}/r2/buckets/${R2_BUCKET}/objects/\${encodedPath}\`,
      headers: {
        "Content-Type": f.contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
      body: bytes,
    });
    results.push({ key: f.key, bytes: bytes.length });
  }
  return results;
}`

      const result = (await this.request("tools/call", {
        name: "cloudflare_execute",
        arguments: {
          account_id: ACCOUNT_ID,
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

function getComponentUploadItems(slug: string, componentOutDir: string) {
  const specs: Array<{ file: string; contentType: string }> = [
    { file: "light.mp4", contentType: "video/mp4" },
    { file: "light.webm", contentType: "video/webm" },
    { file: "light.webp", contentType: "image/webp" },
    { file: "dark.mp4", contentType: "video/mp4" },
    { file: "dark.webm", contentType: "video/webm" },
    { file: "dark.webp", contentType: "image/webp" },
  ]
  return specs.map((s) => ({
    key: `${R2_PREFIX}/${slug}/${s.file}`,
    contentType: s.contentType,
    filePath: path.join(componentOutDir, s.file),
  }))
}

function hasAllLocalAssets(componentOutDir: string): boolean {
  const required = [
    "light.mp4",
    "light.webm",
    "light.webp",
    "dark.mp4",
    "dark.webm",
    "dark.webp",
  ]
  return required.every((f) => {
    const p = path.join(componentOutDir, f)
    return fs.existsSync(p) && fs.statSync(p).size > 0
  })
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
  console.log(
    `Discovered ${allTargets.length} components; processing ${targets.length} -> ${options.outDir}`
  )

  const reports: RecordingReport[] = []
  const failed: Array<{ slug: string; error: string }> = []

  if (!options.uploadOnly) {
    const playwright = await loadPlaywright()
    const edgePath = findEdgeExecutable()
    const browser = await playwright.chromium.launch({
      executablePath: edgePath,
      headless: true,
      args: [
        "--enable-webgl",
        "--use-gl=angle",
        "--ignore-gpu-blocklist",
        "--disable-gpu-sandbox",
        "--autoplay-policy=no-user-gesture-required",
      ],
    })

    let index = 0
    const worker = async () => {
      while (index < targets.length) {
        const currentIndex = index++
        const target = targets[currentIndex]
        const componentOutDir = path.join(options.outDir, target.slug)
        fs.mkdirSync(componentOutDir, { recursive: true })

        if (options.skipExisting && hasAllLocalAssets(componentOutDir)) {
          console.log(
            `[${currentIndex + 1}/${targets.length}] SKIP ${target.slug} (local assets exist)`
          )
          continue
        }

        try {
          const warnings: string[] = []
          const recordWithGate = async (theme: Theme) => {
            let metrics = await recordSingleClip(
              browser,
              options.baseUrl,
              target,
              theme,
              componentOutDir
            )
            if (metrics.posterStdDev < 2.0) {
              // Retry once with extra settle time
              metrics = await recordSingleClip(
                browser,
                options.baseUrl,
                target,
                theme,
                componentOutDir,
                900
              )
            }
            if (metrics.posterStdDev < 2.0) {
              warnings.push(
                `${theme}: low poster stddev (${metrics.posterStdDev.toFixed(2)})`
              )
            }
            if (
              metrics.mp4Bytes < MIN_ASSET_BYTES ||
              metrics.webmBytes < MIN_ASSET_BYTES
            ) {
              warnings.push(
                `${theme}: small video size (mp4=${metrics.mp4Bytes}, webm=${metrics.webmBytes})`
              )
            }
            if (metrics.mp4Bytes > MAX_MP4_BYTES) {
              warnings.push(`${theme}: mp4 over 800KB (${metrics.mp4Bytes})`)
            }
            return metrics
          }

          const light = await recordWithGate("light")
          const dark = await recordWithGate("dark")

          reports.push({
            slug: target.slug,
            demoName: target.demoName,
            light,
            dark,
            warnings,
          })

          const warnSuffix = warnings.length
            ? ` WARN: ${warnings.join("; ")}`
            : ""
          console.log(
            `[${currentIndex + 1}/${targets.length}] OK ${target.slug} | L(${Math.round(light.mp4Bytes / 1024)}k/${Math.round(light.webmBytes / 1024)}k/${Math.round(light.webpBytes / 1024)}k σ=${light.posterStdDev.toFixed(1)}) D(${Math.round(dark.mp4Bytes / 1024)}k/${Math.round(dark.webmBytes / 1024)}k/${Math.round(dark.webpBytes / 1024)}k σ=${dark.posterStdDev.toFixed(1)})${warnSuffix}`
          )
        } catch (err) {
          const message = err instanceof Error ? err.message : String(err)
          failed.push({ slug: target.slug, error: message })
          console.error(
            `[${currentIndex + 1}/${targets.length}] FAIL ${target.slug}: ${message}`
          )
        }
      }
    }

    const workers = Array.from(
      { length: Math.min(options.concurrency, targets.length) },
      () => worker()
    )
    await Promise.all(workers)
    await browser.close()
  }

  if (failed.length > 0) {
    console.error("Failed recordings:", failed)
  }

  // Write summary report
  const reportPath = path.join(options.outDir, "recording-report.json")
  fs.writeFileSync(
    reportPath,
    JSON.stringify(
      { recordedAt: new Date().toISOString(), reports, failed },
      null,
      2
    )
  )

  if (!options.noUpload) {
    const uploadTargets = targets.filter((t) =>
      hasAllLocalAssets(path.join(options.outDir, t.slug))
    )
    if (uploadTargets.length === 0) {
      console.log("No assets ready to upload.")
    } else {
      console.log(
        `Uploading ${uploadTargets.length} components (${uploadTargets.length * 6} files) to R2 bucket "${R2_BUCKET}"...`
      )
      const mcp = new CloudflareMcpClient()
      await mcp.connect()
      try {
        for (let i = 0; i < uploadTargets.length; i++) {
          const target = uploadTargets[i]
          const items = getComponentUploadItems(
            target.slug,
            path.join(options.outDir, target.slug)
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
            `[upload ${i + 1}/${uploadTargets.length}] ${CDN_BASE}/${R2_PREFIX}/${target.slug}/{light,dark}.{mp4,webm,webp}`
          )
        }
      } finally {
        mcp.close()
      }
    }
  }

  if (failed.length > 0) {
    process.exitCode = 1
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
