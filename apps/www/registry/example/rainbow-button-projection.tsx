"use client"

import { useState } from "react"

import { RainbowButton } from "@/registry/magicui/rainbow-button"

export default function RainbowButtonProjection() {
  const [live, setLive] = useState(false)

  return (
    <RainbowButton
      type="button"
      variant="outline"
      aria-pressed={live}
      aria-label="Go live"
      onClick={() => setLive((value) => !value)}
      className="isolate h-[54px] w-44 max-w-full rounded-[18px] border-0 p-0 text-white shadow-[0_2px_4px_#04041259] transition-[scale] duration-150 [--speed:5s] before:-bottom-1 before:-z-10 before:h-1/3 before:w-[86%] before:blur-md focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-500 focus-visible:outline-solid motion-safe:active:scale-[.97] motion-reduce:transition-none"
      style={{
        backgroundImage:
          "linear-gradient(90deg,#00b7ff,#5b5bff,#d13bff,#ff2f87,#ff7a1f,#ffc21a,#ff7a1f,#ff2f87,#d13bff,#5b5bff,#00b7ff)",
      }}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-[30%] top-[97%] -z-10 h-20 origin-top [mask-image:linear-gradient(#000,#0006_35%,transparent_92%),conic-gradient(from_139deg_at_50%_-84px,transparent,#000_16deg_66deg,transparent_82deg)] [mask-composite:intersect] opacity-85 [background:inherit] group-hover:opacity-100 group-aria-pressed:scale-x-105 group-aria-pressed:scale-y-125 group-aria-pressed:opacity-100 motion-safe:transition-[scale,opacity] motion-safe:duration-500 motion-safe:ease-[cubic-bezier(.23,1,.32,1)]"
      >
        <span className="absolute inset-0 bg-[repeating-conic-gradient(from_177deg_at_50%_-84px,transparent_0deg,#ffffff80_.6deg,transparent_1.5deg_6deg)]" />
      </span>
      <span className="relative flex size-full items-center justify-center gap-2.5 rounded-[inherit] bg-linear-to-b from-[#454653] via-[#1e1f27] to-[#090a11] text-[15px] font-semibold tracking-[-0.01em] shadow-[inset_0_1px_1px_#ffffffb3,inset_0_0_0_1px_#ffffff1a]">
        <span
          aria-hidden="true"
          className="size-2 rounded-full bg-white/45 transition-[background-color,box-shadow] duration-300 group-aria-pressed:bg-[#ff4d5e] group-aria-pressed:shadow-[0_0_0_3px_#ff4d5e40,0_0_10px_#ff4d5e]"
        />
        {live ? "You’re live" : "Go live"}
      </span>
      <span
        aria-hidden="true"
        className="absolute inset-x-[10%] bottom-0 h-[3px] rounded-full shadow-[inset_0_1px_1px_#fffc,0_0_6px_#fff9] [background:inherit]"
      />
    </RainbowButton>
  )
}
