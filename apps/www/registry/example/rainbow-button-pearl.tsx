"use client"

import { useState } from "react"
import { motion, useReducedMotion } from "motion/react"

import { RainbowButton } from "@/registry/magicui/rainbow-button"

function Bubble() {
  return (
    <span className="block size-full rounded-full bg-[radial-gradient(circle_at_30%_23%,white_6%,transparent_15%),radial-gradient(circle_at_68%_80%,#fff9af,transparent_28%),radial-gradient(circle_at_40%_40%,#fff4_20%,#87dfff_48%,#ed97ec_69%,#fff_77%)] shadow-[inset_0_0_0_1px_#806bb04d,0_2px_4px_#52498140]" />
  )
}

export default function RainbowButtonPearl() {
  const [burst, setBurst] = useState(0)
  const reduced = useReducedMotion()

  return (
    <RainbowButton
      type="button"
      variant="outline"
      onClick={() => setBurst((value) => value + 1)}
      className="h-14 w-52 max-w-full gap-3 rounded-full border-0 text-[15px] font-semibold tracking-tight text-[#3d335e] shadow-[0_0_0_1px_#9385bf80,0_3px_4px_#6960b22e,0_12px_24px_-10px_#a377e6a1,inset_0_2px_2px_white,inset_0_-4px_5px_#9277cb66,inset_0_-7px_8px_white] transition-transform [--speed:8s] before:opacity-40 hover:saturate-150 focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-500 focus-visible:outline-solid motion-safe:active:scale-95 motion-reduce:transition-none"
      style={{
        backgroundImage:
          "linear-gradient(165deg,#ffffffb3,transparent 45%,#fff9 55%,transparent),linear-gradient(115deg,#ffc8e9,#d2c0ff,#aaf7ff,#fff2bb,#ffc0fa,#b8caff,#ffc8e9)",
      }}
    >
      <span
        aria-hidden="true"
        className="absolute inset-1 rounded-full border border-white/75 bg-linear-to-b from-white/45 via-transparent to-white/20"
      />
      <span
        aria-hidden="true"
        className="relative size-7 motion-safe:transition-transform motion-safe:group-hover:scale-110"
      >
        <span className="absolute bottom-0 left-0 size-5">
          <Bubble />
        </span>
        <span className="absolute top-0 right-0 size-3">
          <Bubble />
        </span>
        <span className="absolute right-0 bottom-0 size-1.5">
          <Bubble />
        </span>
      </span>
      <span className="relative text-shadow-[0_1px_white]">Blow bubbles</span>
      {burst > 0 && (
        <span
          key={burst}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-1/2"
        >
          {[-62, -27, 0, 38, 58].map((x, index) => (
            <motion.span
              key={x}
              className="absolute -translate-x-1/2"
              style={{ width: 12 + (index % 3) * 6, aspectRatio: 1 }}
              initial={{ opacity: 0 }}
              animate={{
                opacity: [0, 1, 1, 0],
                x: reduced ? x : [x / 2, x],
                y: reduced ? -30 : [0, -65 - (index % 2) * 20],
              }}
              transition={{ duration: 1.2, delay: index * 0.08 }}
            >
              <Bubble />
            </motion.span>
          ))}
        </span>
      )}
    </RainbowButton>
  )
}
