"use client"

import { useState } from "react"

import { RainbowButton } from "@/registry/magicui/rainbow-button"

const corners =
  "linear-gradient(#000 0 0) center / calc(100% - 16px) 100% no-repeat, linear-gradient(#000 0 0) center / calc(100% - 8px) calc(100% - 8px) no-repeat, linear-gradient(#000 0 0) center / 100% calc(100% - 16px) no-repeat"
const hues = [
  "#ff3d7f",
  "#ff8a2b",
  "#ffe14d",
  "#4dff9d",
  "#2fe3ff",
  "#5b7bff",
  "#b44dff",
]
const lights = `linear-gradient(90deg,${hues
  .flatMap((hue, i) =>
    [0, 1, 2, 3].map((step) => {
      const at = ((i * 4 + step) * 100) / 28
      const next = hues[(i + 1) % hues.length]
      return `color-mix(in oklab,${next} ${step * 25}%,${hue}) ${at}% ${at + 100 / 28}%`
    })
  )
  .join(",")})`
const levels = ["#2fe3ff", "#4dff9d", "#ffe14d", "#ff4d7d"]

export default function RainbowButtonArcade() {
  const [level, setLevel] = useState(2)

  return (
    <RainbowButton
      type="button"
      variant="outline"
      onClick={() => setLevel((value) => (value % 4) + 1)}
      className="isolate h-14 w-[212px] max-w-full rounded-none border-0 bg-none p-0 text-white transition-none [--speed:8s] before:-bottom-3 before:-z-20 before:h-1/2 before:w-[90%] before:opacity-60 before:blur-md focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-fuchsia-500 focus-visible:outline-solid dark:bg-none"
      style={{ backgroundImage: "none" }}
    >
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 -bottom-2 -z-10 bg-[length:200%] [background-position:inherit] after:absolute after:inset-0 after:bg-[#0d0630b8]"
        style={{ mask: corners, backgroundImage: lights }}
      />
      <span
        className="relative size-full bg-[length:200%] [background-position:inherit] p-1 group-active:translate-y-1"
        style={{ mask: corners, backgroundImage: lights }}
      >
        <span
          className="flex size-full items-center justify-center gap-3 bg-[linear-gradient(#5b3fb8_4px,transparent_4px),linear-gradient(#2a1a5e_55%,#1c1145_55%)] font-mono text-base leading-none font-extrabold tracking-wide uppercase text-shadow-[0_2px_#7a2bd6] group-hover:brightness-125"
          style={{ mask: corners }}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 11 10"
            className="size-6"
            shapeRendering="crispEdges"
          >
            <title>Pixel heart</title>
            <path
              fill="#ff3b6f"
              d="M1 1h1V0h2v1h1v1h1V1h1V0h2v1h1v1h1v3h-1v1H9v1H8v1H7v1H6v1H5V9H4V8H3V7H2V6H1V5H0V2h1Z"
            />
            <path fill="#fff" d="M2 2h2v1H3v1H2Z" />
            <path
              fill="#b3164f"
              d="M10 3h1v2h-1v1H9v1H8v1H7v1H6v1H5V8h1V7h1V6h1V5h1V4h1Z"
            />
          </svg>
          Power up
          <span aria-hidden="true" className="flex gap-0.5">
            {levels.map((color, index) => (
              <span
                key={color}
                className="h-4 w-1.5 shadow-[inset_0_2px_#ffffff80,inset_0_-2px_#0003]"
                style={{
                  background: index < level ? color : "#4a3a80",
                  opacity: index < level ? 1 : 0.6,
                }}
              />
            ))}
          </span>
          <span role="status" className="sr-only">
            Level {level} of 4
          </span>
        </span>
      </span>
    </RainbowButton>
  )
}
