"use client"

import { useState } from "react"

import { RainbowButton } from "@/registry/magicui/rainbow-button"

export default function RainbowButtonProjection() {
  const [wide, setWide] = useState(false)

  return (
    <RainbowButton
      type="button"
      variant="outline"
      aria-pressed={wide}
      onClick={() => setWide((value) => !value)}
      className="isolate h-[54px] w-48 max-w-full rounded-[18px] border-0 p-0.5 text-white shadow-[0_3px_5px_#04041250] [--speed:4s] before:bottom-0 before:h-1/3 before:w-4/5 before:blur-lg hover:brightness-110 focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-500 focus-visible:outline-solid motion-safe:active:scale-95 motion-reduce:transition-none"
      style={{
        backgroundImage:
          "linear-gradient(90deg,#43ebff,#6981ff,#ff62df,#ffad70,#fff884,#56ffae,#43ebff)",
      }}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-[8%] top-[98%] -z-10 h-16 origin-top [transform:perspective(110px)_rotateX(32deg)] [mask-image:linear-gradient(black,transparent_95%),linear-gradient(to_right,transparent,black_15%_85%,transparent)] [mask-composite:intersect] opacity-80 [background:inherit] group-hover:opacity-100 group-aria-pressed:h-[72px] group-aria-pressed:scale-x-110 motion-safe:transition-[height,scale,opacity] motion-safe:duration-500"
      >
        <span className="absolute inset-0 bg-[repeating-conic-gradient(from_90deg_at_50%_-80%,transparent_0deg,#ffffff59_1deg,transparent_3deg_6deg)]" />
      </span>
      <span className="relative flex size-full items-center justify-center gap-2.5 rounded-2xl bg-linear-to-b from-[#535564] via-[#22232b] to-[#080912] text-[15px] font-semibold tracking-tight shadow-[inset_0_1px_1px_#fffa,inset_0_-3px_4px_#000,0_-2px_0_#15151a]">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="size-5 fill-none stroke-current drop-shadow-[0_0_4px_#bddeff] motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-aria-pressed:rotate-180"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <title>Light rays</title>
          <circle cx="12" cy="12" r="4" fill="white" />
          <path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2.5 2.5m11 11L20 20M4 20l2.5-2.5m11-11L20 4" />
        </svg>
        High beam
      </span>
      <span
        aria-hidden="true"
        className="absolute inset-x-[14%] bottom-0 h-[3px] rounded-full shadow-[inset_0_1px_1px_#fffc,0_1px_4px_#fff9] [background:inherit]"
      />
    </RainbowButton>
  )
}
