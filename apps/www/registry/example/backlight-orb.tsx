"use client"

import { useState } from "react"
import { motion, useReducedMotion } from "motion/react"

import { Backlight } from "@/registry/magicui/backlight"

const BLOBS = [
  { color: "#5b7cff", position: "-top-[10%] -left-[10%]", duration: 9 },
  { color: "#ff5ca8", position: "-right-[15%] top-[5%]", duration: 12 },
  { color: "#38d6ff", position: "-bottom-[20%] left-[0%]", duration: 10 },
  { color: "#a45cff", position: "-right-[5%] -bottom-[15%]", duration: 14 },
]

export default function BacklightOrb() {
  const [listening, setListening] = useState(false)
  const reduceMotion = useReducedMotion()

  return (
    <div className="flex flex-col items-center gap-10">
      <motion.button
        type="button"
        aria-label="Voice input"
        aria-pressed={listening}
        onClick={() => setListening((value) => !value)}
        className="focus-visible:outline-ring size-44 cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-8"
        animate={{
          scale: listening && !reduceMotion ? [1, 1.09, 1.03, 1.12, 1] : 1,
        }}
        transition={
          listening
            ? { duration: 1.8, ease: "easeInOut", repeat: Infinity }
            : { duration: 0.3 }
        }
      >
        <Backlight
          blur={30}
          saturation={1.5}
          opacity={listening ? 0.8 : 0.5}
          className="size-full"
        >
          <span className="relative block size-full overflow-hidden rounded-full bg-[#7a6bff]">
            {BLOBS.map((blob) => (
              <motion.span
                key={blob.color}
                className={`absolute size-[85%] rounded-full blur-xl ${blob.position}`}
                style={{ background: blob.color, originX: 0.75, originY: 0.7 }}
                animate={reduceMotion ? undefined : { rotate: 360 }}
                transition={{
                  duration: blob.duration,
                  ease: "linear",
                  repeat: Infinity,
                }}
              />
            ))}
            <span className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_32%_22%,#ffffffb3,transparent_38%)] shadow-[inset_0_-12px_28px_#ffffff40,inset_0_2px_6px_#ffffff80]" />
          </span>
        </Backlight>
      </motion.button>
      <p
        aria-live="polite"
        className="text-foreground/70 relative text-sm font-medium"
      >
        {listening ? "Listening" : "Tap to talk"}
      </p>
    </div>
  )
}
