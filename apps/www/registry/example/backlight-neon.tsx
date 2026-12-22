"use client"

import { useState } from "react"
import { motion, useReducedMotion } from "motion/react"

import { Backlight } from "@/registry/magicui/backlight"

const FRAME =
  "M44 12H316A32 32 0 0 1 348 44V116A32 32 0 0 1 316 148H44A32 32 0 0 1 12 116V44A32 32 0 0 1 44 12Z"
const LETTERS = [
  "M76 48C92 48 102 60 102 80S92 112 76 112 50 100 50 80 60 48 76 48Z",
  "M130 112V48H152A19 19 0 0 1 152 87H130",
  "M238 48H200V112H238M200 80H232",
  "M264 112V48L308 112V48",
]

const TUBES = [
  { color: "#ff2f6d", paths: [FRAME] },
  { color: "#2ec8ff", paths: LETTERS },
]

export default function BacklightNeon() {
  const [on, setOn] = useState(true)
  const reduceMotion = useReducedMotion()

  return (
    <button
      type="button"
      aria-label="Open sign"
      aria-pressed={on}
      onClick={() => setOn((value) => !value)}
      className="relative w-full max-w-md cursor-pointer rounded-3xl border border-white/10 bg-[#0c0a10] px-10 py-14 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pink-500 sm:px-14"
    >
      <span className="relative block">
        <svg viewBox="0 0 360 160" className="block w-full" aria-hidden="true">
          {TUBES.map((tube) =>
            tube.paths.map((path) => (
              <path
                key={path}
                d={path}
                fill="none"
                stroke="#2b2731"
                strokeWidth="8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))
          )}
        </svg>
        <motion.span
          className="absolute inset-0 block"
          initial={false}
          animate={{
            opacity: on && !reduceMotion ? [0, 1, 0.2, 1, 0.5, 1] : Number(on),
          }}
          transition={{ duration: on ? 0.6 : 0.12, ease: "linear" }}
        >
          <Backlight blur={18} saturation={1.8}>
            <svg
              viewBox="0 0 360 160"
              className="block w-full overflow-visible"
              aria-hidden="true"
            >
              {TUBES.map((tube) =>
                tube.paths.map((path) => (
                  <g
                    key={path}
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d={path} stroke={tube.color} strokeWidth="8" />
                    <path
                      d={path}
                      stroke="#fff"
                      strokeOpacity="0.85"
                      strokeWidth="2.5"
                    />
                  </g>
                ))
              )}
            </svg>
          </Backlight>
        </motion.span>
      </span>
    </button>
  )
}
