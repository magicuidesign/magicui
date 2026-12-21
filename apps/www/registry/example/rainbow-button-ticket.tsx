"use client"

import { useState } from "react"

import { RainbowButton } from "@/registry/magicui/rainbow-button"

export default function RainbowButtonTicket() {
  const [punched, setPunched] = useState(false)

  return (
    <RainbowButton
      type="button"
      variant="outline"
      aria-pressed={punched}
      onClick={() => setPunched((value) => !value)}
      className="h-16 w-56 max-w-full rounded-lg border-0 bg-none p-0 text-[#242142] drop-shadow-[0_5px_5px_#40337038] transition-transform [--speed:6s] focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-500 focus-visible:outline-solid motion-safe:hover:-rotate-2 motion-safe:active:scale-95 motion-reduce:transition-none dark:bg-none"
    >
      <span
        className="flex size-full rounded-lg [mask-image:radial-gradient(circle_at_75%_0,transparent_5px,black_5.5px),radial-gradient(circle_at_75%_100%,transparent_5px,black_5.5px)] bg-[length:200%] [background-position:inherit] [mask-composite:intersect] shadow-[inset_0_0_0_1px_#4a386a70,inset_0_2px_3px_white] group-hover:saturate-150"
        style={{
          backgroundImage:
            "repeating-linear-gradient(120deg,#ffffff55 0 1px,transparent 1px 4px),linear-gradient(112deg,#c1b5ff,#ffcef5 12%,#fff6bd 18%,#b0f5ff 26%,#b8b5fa 34%,#ffe7fc 43%,#bbcfff 52%,#c4ffed 65%,#ffdcab 78%,#ffc3f8 90%,#c1b5ff)",
        }}
      >
        <span className="flex w-3/4 items-center justify-center gap-2 border-r border-dashed border-current/60">
          <svg
            aria-hidden="true"
            viewBox="0 0 32 32"
            className="size-8 fill-current motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:rotate-90"
          >
            <title>Starburst</title>
            <path d="M16 0 18 10 24 2 21 12 30 8 22 14 32 16 22 18 30 24 21 20 24 30 18 22 16 32 14 22 8 30 11 20 2 24 10 18 0 16 10 14 2 8 11 12 8 2 14 10Z" />
          </svg>
          <span className="flex flex-col items-start leading-none">
            <span className="text-lg font-black tracking-tight uppercase">
              Admit one
            </span>
            <span
              aria-hidden="true"
              className="font-mono text-[10px] tracking-[0.18em] uppercase"
            >
              Row A · 001
            </span>
          </span>
        </span>
        <span aria-hidden="true" className="grid w-1/4 place-items-center">
          <span className="col-start-1 row-start-1 h-9 w-8 bg-[repeating-linear-gradient(90deg,currentColor_0_1px,transparent_1px_3px,currentColor_3px_6px,transparent_6px_7px,currentColor_7px_9px,transparent_9px_12px)] group-aria-pressed:opacity-0" />
          <span className="col-start-1 row-start-1 grid size-9 scale-0 -rotate-12 place-items-center rounded-full bg-[#242142] text-white ring-2 ring-white group-aria-pressed:scale-100 motion-safe:transition-transform">
            <svg
              viewBox="0 0 24 24"
              className="size-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
            >
              <title>Punched</title>
              <path d="m5 12 5 5L20 7" />
            </svg>
          </span>
        </span>
      </span>
    </RainbowButton>
  )
}
