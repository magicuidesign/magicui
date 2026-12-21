"use client"

import { useState } from "react"
import { Repeat2 } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"

import { RippleButton } from "@/registry/magicui/ripple-button"

export default function RippleButtonVinyl() {
  const [flips, setFlips] = useState(0)
  const sideA = flips % 2 === 0
  const reduceMotion = useReducedMotion()

  return (
    <RippleButton
      type="button"
      aria-label={sideA ? "Side A, flip record" : "Side B, flip record"}
      rippleColor={sideA ? "#ff5a29" : "#52d9cd"}
      duration="850ms"
      onClick={() => setFlips((count) => count + 1)}
      className="h-16 w-48 justify-start rounded-full border border-[#d1c6b8] bg-[linear-gradient(#fffdf6,#ede6d8)] p-1 text-[#231e1c] shadow-[inset_0_2px_white,0_2px_0_#b2a591,0_6px_12px_-4px_#29180055] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-500 motion-safe:active:translate-y-px [&_.animate-rippling]:bg-[repeating-radial-gradient(circle_closest-side,#13131344_0_1px,transparent_1px_8px)]"
    >
      <span className="flex items-center gap-4">
        <motion.span
          aria-hidden="true"
          className="grid size-[54px] place-items-center rounded-full border-2 border-black shadow-md"
          style={{
            background:
              "repeating-radial-gradient(circle closest-side,#0006 0 1px,transparent 1px 2px), conic-gradient(#111,#616161 12%,#121212 23%,#191919 50%,#737373 62%,#111 73%)",
          }}
          animate={
            reduceMotion
              ? undefined
              : { rotate: flips * 360, rotateY: flips * 180 }
          }
          transition={{ duration: 0.65, ease: "easeInOut" }}
        >
          <span
            className="grid size-5 place-items-center rounded-full ring-1 ring-black"
            style={{ backgroundColor: sideA ? "#ff5a29" : "#52d9cd" }}
          >
            <span className="size-1 rounded-full bg-black" />
          </span>
        </motion.span>
        <span aria-live="polite" className="text-lg font-bold tracking-tight">
          Side {sideA ? "A" : "B"}
        </span>
        <Repeat2 aria-hidden="true" size={20} />
      </span>
    </RippleButton>
  )
}
