"use client"

import { useEffect, useRef, useState } from "react"
import { Pause, Play } from "lucide-react"
import { useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"
import { Marquee } from "@/registry/magicui/marquee"

const codes = { English: "en", Spanish: "es", French: "fr", German: "de" }
type Language = keyof typeof codes

const translations = ["Spanish", "French", "German"] as const
const languages = ["English", ...translations] as const

const speech: Record<Language, string>[] = [
  {
    English: "Good morning,",
    Spanish: "Buenos días,",
    French: "Bonjour,",
    German: "Guten Morgen,",
  },
  {
    English: "your table",
    Spanish: "su mesa",
    French: "votre table",
    German: "Ihr Tisch",
  },
  {
    English: "is ready",
    Spanish: "está lista",
    French: "est prête",
    German: "steht bereit,",
  },
  {
    English: "by the window.",
    Spanish: "junto a la ventana.",
    French: "près de la fenêtre.",
    German: "direkt am Fenster.",
  },
  {
    English: "Would you like",
    Spanish: "¿Le apetece",
    French: "Voulez-vous",
    German: "Möchten Sie",
  },
  {
    English: "coffee first,",
    Spanish: "un café primero",
    French: "d'abord un café",
    German: "zuerst Kaffee",
  },
  {
    English: "or breakfast?",
    Spanish: "o el desayuno?",
    French: "ou un petit-déjeuner ?",
    German: "oder Frühstück?",
  },
]

const SPEED = 74
const PITCH = 7

const hash = (n: number) => {
  const x = Math.sin(n * 127.1) * 43758.5453
  return x - Math.floor(x)
}

/** Loudness at a point in the speech. Each phrase swells, fades and dips. */
function voice(at: number, bar: number, phrases: HTMLElement[]) {
  const index = phrases.findIndex((el) => at < el.offsetLeft + el.offsetWidth)
  if (index < 0) return 0
  const { offsetLeft, offsetWidth } = phrases[index]
  const share = Math.max(0, (at - offsetLeft) / offsetWidth)
  const breath = Math.sin(Math.PI * share) ** 0.6
  const syllable = 0.55 + 0.45 * Math.abs(Math.sin(at / 19 + index))
  return breath * syllable * (0.35 + 0.65 * hash(bar + 3))
}

/** Moves the speech past the playhead and draws its sound. */
function createPlayer(stage: HTMLElement, canvas: HTMLCanvasElement) {
  const context = canvas.getContext("2d")
  const tracks = [...stage.querySelectorAll<HTMLElement>("[data-track] > *")]
  const phrases = [...tracks[0].children] as HTMLElement[]
  const runs = tracks.flatMap((track) => track.getAnimations())
  let [progress, energy, time] = [0.02, 0, 0]

  return (dt: number, playing: boolean) => {
    if (!context) return
    time += dt
    energy += (Number(playing) - energy) * (1 - Math.exp(-dt * 5))
    if (!playing && energy < 0.01) energy = 0
    const loop = tracks[0].offsetWidth
    progress = (progress + (SPEED * energy * dt) / loop) % 1
    for (const run of runs) {
      const { duration } = run.effect?.getComputedTiming() ?? {}
      run.currentTime = progress * Number(duration)
    }

    const [width, height] = [canvas.clientWidth, canvas.clientHeight]
    const ratio = Math.min(devicePixelRatio, 2)
    if (canvas.width !== Math.round(width * ratio)) {
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
    }
    context.setTransform(ratio, 0, 0, ratio, 0, 0)
    context.clearRect(0, 0, width, height)

    const style = getComputedStyle(canvas)
    const spoken = context.createLinearGradient(0, 0, width / 2, 0)
    spoken.addColorStop(0, "#ff8a5c")
    spoken.addColorStop(0.5, "#f0509a")
    spoken.addColorStop(1, "#6d5cff")
    const count = Math.round(loop / PITCH)
    const pitch = loop / count
    const start = progress * loop
    const origin = phrases[0].offsetLeft
    const head = width / 2

    for (let k = Math.floor(start / pitch); ; k++) {
      const x = k * pitch - start + pitch / 2
      if (x > width) break
      const bar = ((k % count) + count) % count
      const at = origin + (bar + 0.5) * pitch
      const near = Math.exp(-(((x - head) / 46) ** 2))
      const shake = 1 + 0.35 * near * Math.sin(time * 17 + bar * 1.9)
      const swell = (0.68 + 0.5 * near) * shake * energy * 0.86
      const length = Math.max(3, voice(at, bar, phrases) * swell * height)
      context.fillStyle = x < head ? spoken : style.color
      context.globalAlpha = x < head ? 1 : 0.22
      context.beginPath()
      context.roundRect(x - 1.5, (height - length) / 2, 3, length, 1.5)
      context.fill()
    }
    context.globalAlpha = 1
  }
}

function Track({ language }: { language: Language }) {
  return (
    <Marquee
      data-track
      repeat={3}
      className="*:animate-marquee! p-0 [--duration:20s] [--gap:0px] *:[animation-play-state:paused]!"
    >
      {speech.map((phrase) => (
        // Every language is in the cell, so its width never changes.
        <span
          key={phrase.English}
          className="grid shrink-0 justify-items-center px-3 *:col-start-1 *:row-start-1"
        >
          {languages.map((item) => (
            <span
              key={item}
              lang={codes[item]}
              className={cn(
                "whitespace-nowrap transition-[opacity,filter] duration-500",
                item !== language && "opacity-0 blur-[5px]"
              )}
            >
              {phrase[item]}
            </span>
          ))}
        </span>
      ))}
    </Marquee>
  )
}

export default function MarqueeCaptions() {
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const live = useRef(true)
  const still = useReducedMotion() ?? false
  const [playing, setPlaying] = useState(true)
  const [language, setLanguage] = useState<Language>("Spanish")

  useEffect(() => {
    live.current = playing
  }, [playing])

  // Speech starts paused for people who prefer less motion.
  useEffect(() => {
    if (!still) return
    const wait = requestAnimationFrame(() => setPlaying(false))
    return () => cancelAnimationFrame(wait)
  }, [still])

  useEffect(() => {
    if (!stage.current || !canvas.current) return
    const frame = createPlayer(stage.current, canvas.current)
    let [request, last] = [0, 0]
    const loop = (now: number) => {
      request = requestAnimationFrame(loop)
      frame(Math.min(0.05, (now - last) / 1000), live.current)
      last = now
    }
    const observer = new IntersectionObserver((entries) => {
      cancelAnimationFrame(request)
      if (entries.at(-1)?.isIntersecting) request = requestAnimationFrame(loop)
    })
    observer.observe(stage.current)
    return () => {
      cancelAnimationFrame(request)
      observer.disconnect()
    }
  }, [])

  return (
    <div className="@container w-full max-w-[760px]">
      <section className="flex flex-col items-center text-center">
        <h2 className="text-[32px] leading-[1.05] font-semibold tracking-[-0.045em] text-balance @lg:text-[46px]">
          <span className="inline-block">Speak once.</span>{" "}
          <span className="inline-block">Reach everyone.</span>
        </h2>
        <p className="text-muted-foreground mt-3 px-4 text-[16px] leading-6 tracking-[-0.01em] text-balance">
          Live captions in the language of each guest.
        </p>

        <p className="sr-only">
          {speech.map((phrase) => phrase.English).join(" ")}
        </p>
        <p className="sr-only" lang={codes[language]} aria-live="polite">
          {speech.map((phrase) => phrase[language]).join(" ")}
        </p>
        <div
          ref={stage}
          aria-hidden="true"
          className="relative mt-7 w-full mask-x-from-78% mask-x-to-100% text-[24px] leading-8 font-medium tracking-[-0.03em] @lg:text-[30px] @lg:leading-10"
        >
          <canvas ref={canvas} className="text-foreground h-[112px] w-full" />
          <div className="relative mt-4">
            <div className="text-muted-foreground/70 [clip-path:inset(0_0_0_50%)]">
              <Track language="English" />
            </div>
            <div className="absolute inset-0 [clip-path:inset(0_50%_0_0)]">
              <Track language={language} />
            </div>
          </div>
          <div className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 rounded-full bg-[#6d5cff] shadow-[0_0_14px_#6d5cff66]" />
        </div>

        <div className="mt-7 flex items-center gap-2">
          <button
            type="button"
            aria-label={playing ? "Pause" : "Play"}
            onClick={() => setPlaying(!playing)}
            className="bg-foreground text-background grid size-11 shrink-0 place-items-center rounded-full transition-[scale] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6d5cff] motion-safe:active:scale-95"
          >
            {playing ? (
              <Pause size={17} fill="currentColor" strokeWidth={0} />
            ) : (
              <Play size={17} fill="currentColor" strokeWidth={0} />
            )}
          </button>
          <div className="flex rounded-full bg-black/5 p-1 dark:bg-white/10">
            {translations.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={item === language}
                onClick={() => setLanguage(item)}
                className="text-muted-foreground aria-pressed:text-foreground h-9 rounded-full px-3 text-[14px] font-medium transition-[background-color,color,box-shadow] duration-300 focus-visible:outline-2 focus-visible:outline-[#6d5cff] aria-pressed:bg-white aria-pressed:shadow-[0_1px_3px_#00000026] @lg:px-4 dark:aria-pressed:bg-white/15"
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
