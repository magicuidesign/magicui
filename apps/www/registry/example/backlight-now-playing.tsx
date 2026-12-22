"use client"

import { useEffect, useState } from "react"
import {
  PauseIcon,
  PlayIcon,
  SkipBackIcon,
  SkipForwardIcon,
} from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { Backlight } from "@/registry/magicui/backlight"

const TRACKS = [
  {
    title: "Afterglow",
    artist: "Nova Field",
    seconds: 214,
    cover:
      "https://plus.unsplash.com/premium_photo-1672201106204-58e9af7a2888?q=80&w=640&h=640&auto=format&fit=crop",
  },
  {
    title: "Low Tide",
    artist: "Mara Quill",
    seconds: 187,
    cover:
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=640&h=640&auto=format&fit=crop",
  },
  {
    title: "North Star",
    artist: "Halden",
    seconds: 242,
    cover:
      "https://images.unsplash.com/photo-1519681393784-d120267933ba?q=80&w=640&h=640&auto=format&fit=crop",
  },
]

const formatTime = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`

export default function BacklightNowPlaying() {
  const [index, setIndex] = useState(0)
  const [elapsed, setElapsed] = useState(72)
  const [playing, setPlaying] = useState(true)
  const reduceMotion = useReducedMotion()
  const track = TRACKS[index]

  useEffect(() => {
    if (!playing) return
    const timer = setInterval(
      () => setElapsed((value) => (value + 1) % track.seconds),
      1000
    )
    return () => clearInterval(timer)
  }, [playing, track.seconds])

  const skip = (step: number) => {
    setIndex((value) => (value + step + TRACKS.length) % TRACKS.length)
    setElapsed(0)
  }

  return (
    <div className="flex w-64 flex-col gap-5">
      <motion.div
        animate={{ scale: playing || reduceMotion ? 1 : 0.92 }}
        transition={{ type: "spring", duration: 0.5, bounce: 0.15 }}
      >
        <Backlight blur={34} saturation={2.2}>
          <div className="relative aspect-square overflow-hidden rounded-2xl">
            <AnimatePresence initial={false}>
              <motion.img
                key={track.cover}
                src={track.cover}
                alt={`Cover of ${track.title}`}
                className="absolute inset-0 size-full object-cover"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.6 }}
              />
            </AnimatePresence>
          </div>
        </Backlight>
      </motion.div>

      <div className="relative" aria-live="polite">
        <p className="text-foreground text-lg font-semibold tracking-tight">
          {track.title}
        </p>
        <p className="text-foreground/70 text-sm">{track.artist}</p>
      </div>

      <div className="relative">
        <div className="bg-foreground/15 h-1 overflow-hidden rounded-full">
          <div
            className="bg-foreground h-full origin-left rounded-full"
            style={{ transform: `scaleX(${elapsed / track.seconds})` }}
          />
        </div>
        <div className="text-foreground/70 mt-2 flex justify-between text-xs tabular-nums">
          <span>{formatTime(elapsed)}</span>
          <span>{formatTime(track.seconds)}</span>
        </div>
      </div>

      <div className="text-foreground relative flex items-center justify-center gap-6">
        <button
          type="button"
          aria-label="Previous track"
          onClick={() => skip(-1)}
          className="focus-visible:outline-ring rounded-full p-2 transition-transform focus-visible:outline-2 active:scale-90"
        >
          <SkipBackIcon className="size-5 fill-current" />
        </button>
        <button
          type="button"
          aria-label={playing ? "Pause" : "Play"}
          onClick={() => setPlaying((value) => !value)}
          className="bg-foreground text-background focus-visible:outline-ring flex size-12 items-center justify-center rounded-full transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-95"
        >
          {playing ? (
            <PauseIcon className="size-5 fill-current" />
          ) : (
            <PlayIcon className="size-5 translate-x-px fill-current" />
          )}
        </button>
        <button
          type="button"
          aria-label="Next track"
          onClick={() => skip(1)}
          className="focus-visible:outline-ring rounded-full p-2 transition-transform focus-visible:outline-2 active:scale-90"
        >
          <SkipForwardIcon className="size-5 fill-current" />
        </button>
      </div>
    </div>
  )
}
