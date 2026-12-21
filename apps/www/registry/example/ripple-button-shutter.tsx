"use client"

import { useState } from "react"
import { Aperture } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"

import { RippleButton } from "@/registry/magicui/ripple-button"

export default function RippleButtonShutter() {
  const [frame, setFrame] = useState(0)
  const reduceMotion = useReducedMotion()

  return (
    <RippleButton
      type="button"
      duration="420ms"
      rippleColor="#fff9"
      onClick={() => setFrame((value) => value + 1)}
      className="h-[60px] w-52 rounded-2xl border-2 border-zinc-800 bg-[linear-gradient(#454545,#212121_48%,#171717)] px-3 text-white shadow-[inset_0_1px_1px_#fff6,0_3px_0_#0a0a0a,0_8px_13px_-4px_#0006] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-500 motion-safe:active:translate-y-0.5 [&>div]:w-full"
    >
      <span className="flex items-center gap-2.5">
        <span className="grid size-10 place-items-center rounded-full bg-[linear-gradient(#0a0a0a,#626262)] shadow-[0_1px_0_#fff3]">
          <motion.span
            animate={reduceMotion ? undefined : { rotate: frame * 60 }}
            className="grid size-8 place-items-center rounded-full bg-[linear-gradient(#ff7542,#f2340a_65%,#bf2303)] shadow-[inset_0_1px_2px_#ffceab,0_2px_3px_#000]"
          >
            <Aperture aria-hidden="true" size={21} />
          </motion.span>
        </span>
        <span className="text-lg font-semibold tracking-tight">Snap</span>
        <span
          aria-hidden="true"
          className="mx-auto h-6 w-4 bg-[repeating-linear-gradient(90deg,#0009_0_1px,#fff2_1px_2px,transparent_2px_4px)]"
        />
        <span
          aria-live="polite"
          className="rounded-md bg-black px-2 py-1 font-mono text-base tracking-widest text-orange-400 shadow-[inset_0_1px_3px_#000,0_1px_0_#fff3] text-shadow-[0_0_7px_#ff7400]"
        >
          <span className="sr-only">Frame </span>
          {String(frame % 100).padStart(2, "0")}
        </span>
      </span>
    </RippleButton>
  )
}
