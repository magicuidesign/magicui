"use client"

import { useState } from "react"

import { RainbowButton } from "@/registry/magicui/rainbow-button"

const spectrum = [
  "#ff6487",
  "#ffae77",
  "#ffef8a",
  "#6bffca",
  "#54c5ff",
  "#b084ff",
]

export default function RainbowButtonOpal() {
  const [split, setSplit] = useState(false)

  return (
    <RainbowButton
      type="button"
      variant="outline"
      aria-pressed={split}
      onClick={() => setSplit((value) => !value)}
      className="h-14 w-48 max-w-full rounded-2xl border-0 p-[1.5px] text-white shadow-[0_3px_6px_#18153440,0_12px_26px_-12px_#6354ff99] transition-transform [--speed:5s] before:bottom-0 hover:brightness-110 focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-500 focus-visible:outline-solid motion-safe:active:scale-95 motion-reduce:transition-none"
      style={{
        backgroundImage:
          "linear-gradient(110deg,#97faff,#b79bff,#ffaacc,#ffe8a5,#7dffbf,#97faff)",
      }}
    >
      <span className="relative isolate flex size-full items-center justify-center gap-3 overflow-hidden rounded-[14.5px] bg-[radial-gradient(ellipse_at_20%_120%,#423468,#151528_45%,#080812_85%)] pr-3 text-[15px] font-semibold tracking-tight shadow-[inset_0_1px_3px_#ffffff42]">
        <span aria-hidden="true" className="absolute inset-0 -z-10">
          <span className="absolute top-1/2 left-0 h-px w-[26%] bg-linear-to-r from-white/10 to-white shadow-[0_0_5px_#b5dcff]" />
          {spectrum.map((color, index) => (
            <span
              key={color}
              className="absolute top-1/2 left-1/4 h-[1.5px] w-full origin-left [mask-image:linear-gradient(to_right,black,transparent_15%,transparent_53%,black_72%)] opacity-90 transition-transform duration-500 group-hover:brightness-150 motion-reduce:transition-none"
              style={{
                backgroundColor: color,
                boxShadow: `0 0 5px ${color}`,
                transform: `rotate(${(index - 2.5) * (split ? 4.2 : 1.5)}deg)`,
              }}
            />
          ))}
        </span>
        <svg
          aria-hidden="true"
          viewBox="0 0 32 30"
          className="size-8 drop-shadow-[0_0_7px_#a2d7ff88] motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5"
          strokeLinejoin="round"
        >
          <title>Glass prism</title>
          <path
            d="M16 2 30 27H2Z"
            fill="#b9f6ff"
            fillOpacity=".24"
            stroke="#efffff"
            strokeWidth="1.5"
          />
          <path d="m16 2 3 17-17 8Z" fill="#c8f4ff" fillOpacity=".52" />
          <path d="m19 19 11 8H2Z" fill="#c3a4ff" />
          <path d="m16 2 3 17 11 8M19 19 2 27" stroke="white" fill="none" />
        </svg>
        Split light
      </span>
    </RainbowButton>
  )
}
