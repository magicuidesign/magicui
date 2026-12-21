"use client"

import { useState } from "react"

import { RainbowButton } from "@/registry/magicui/rainbow-button"

export default function RainbowButtonVinyl() {
  const [flips, setFlips] = useState(0)
  const side = flips % 2 === 0 ? "A" : "B"

  return (
    <RainbowButton
      type="button"
      variant="outline"
      onClick={() => setFlips((value) => value + 1)}
      className="h-14 w-52 max-w-full justify-start gap-3 rounded-full border-2 border-solid border-[#311e27] bg-[#fff2ce] p-0 text-[#311e27] shadow-[0_3px_0_#311e27,0_8px_12px_#451c3929] transition-transform [--speed:5s] before:opacity-40 focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-orange-500 focus-visible:outline-solid motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-0.5 motion-reduce:transition-none"
      style={{
        backgroundImage:
          "linear-gradient(90deg,#ff5461,#ff9e35,#ffe64c,#66dfaa,#5293fd,#cd80ff,#ff5461)",
      }}
    >
      <span className="absolute inset-0 rounded-full bg-[#fff2ce] [mask-image:linear-gradient(black_68%,transparent_68%_85%,black_85%)]" />
      <span
        aria-hidden="true"
        className="relative -ml-1 grid size-16 place-items-center rounded-full bg-[conic-gradient(from_30deg,#181322,#ffffff38,transparent_25%,#181322_50%,#ffffff38,transparent_75%,#181322),repeating-radial-gradient(#100b13_0_1px,#34313a_1px_2px)] shadow-[0_2px_4px_#27142bad,inset_0_0_0_2px_#17101c] motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:rotate-12"
        style={{ transform: `rotate(${flips * 360}deg)` }}
      >
        <span
          className="grid size-8 place-items-center rounded-full bg-[#ff5b35] text-xs font-black text-black shadow-[inset_0_0_0_2px_#0002,inset_0_0_0_3px_#fff5] ring-1 ring-[#ffefc2] data-[side=B]:bg-[#66dfaa]"
          data-side={side}
        >
          {side}
        </span>
      </span>
      <span className="relative mb-3 text-xl font-black tracking-tighter italic">
        Flip record
      </span>
      <span role="status" className="sr-only">
        Side {side}
      </span>
    </RainbowButton>
  )
}
