"use client"

import { useState } from "react"

import { RainbowButton } from "@/registry/magicui/rainbow-button"

const corners =
  "linear-gradient(black 0 0) center / calc(100% - 16px) 100% no-repeat, linear-gradient(black 0 0) center / calc(100% - 8px) calc(100% - 8px) no-repeat, linear-gradient(black 0 0) center / 100% calc(100% - 16px) no-repeat"

export default function RainbowButtonArcade() {
  const [level, setLevel] = useState(2)

  return (
    <RainbowButton
      type="button"
      variant="outline"
      onClick={() => setLevel((value) => (value % 4) + 1)}
      className="h-14 w-52 max-w-full rounded-none border-0 bg-none p-0 text-white transition-transform [--speed:6s] before:opacity-50 focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-fuchsia-500 focus-visible:outline-solid motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-1 motion-reduce:transition-none dark:bg-none"
    >
      <span
        className="absolute inset-x-0 top-0 -bottom-1.5 bg-[#27134f] motion-safe:transition-transform motion-safe:group-active:-translate-y-1"
        style={{ mask: corners }}
      />
      <span
        className="relative size-full bg-[length:200%] [background-position:inherit] p-1"
        style={{
          mask: corners,
          backgroundImage:
            "linear-gradient(90deg,#ff6198 12%,#ffbc5d 12% 24%,#fff47a 24% 36%,#61fcb7 36% 48%,#54d7ff 48% 60%,#8774ff 60% 72%,#ec7aff 72% 84%,#ff6198 84%)",
        }}
      >
        <span
          className="flex size-full items-center justify-center gap-3 bg-[repeating-linear-gradient(#160f33_0_2px,#241944_2px_4px)] font-mono text-base font-extrabold tracking-wide uppercase text-shadow-[2px_2px_#9835ae] group-hover:brightness-125"
          style={{ mask: corners }}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 11 10"
            className="size-7 motion-safe:transition-transform motion-safe:group-hover:scale-110"
            shapeRendering="crispEdges"
          >
            <title>Pixel heart</title>
            <path
              fill="#fd417a"
              d="M1 1h1V0h2v1h1v1h1V1h1V0h2v1h1v1h1v3h-1v1H9v1H8v1H7v1H6v1H5V9H4V8H3V7H2V6H1V5H0V2h1Z"
            />
            <path fill="#ffe7f4" d="M2 2h2v1H3v1H2Z" />
            <path
              fill="#c32664"
              d="M10 3h1v2h-1v1H9v1H8v1H7v1H6v1H5V8h1V7h1V6h1V5h1V4h1Z"
            />
          </svg>
          Power up
          <span aria-hidden="true" className="flex gap-0.5">
            {["#57eaff", "#67ffa5", "#ffe66b", "#ff6383"].map(
              (color, index) => (
                <span
                  key={color}
                  className="h-4 w-1.5"
                  style={{ backgroundColor: index < level ? color : "#524670" }}
                />
              )
            )}
          </span>
          <span role="status" className="sr-only">
            Level {level} of 4
          </span>
        </span>
      </span>
    </RainbowButton>
  )
}
