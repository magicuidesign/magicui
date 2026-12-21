"use client"

import { useState } from "react"
import { Plane, Star } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"

import { RippleButton } from "@/registry/magicui/ripple-button"

export default function RippleButtonAirmail() {
  const [stamped, setStamped] = useState(false)
  const reduceMotion = useReducedMotion()

  return (
    <div className="relative rounded-md bg-[repeating-linear-gradient(-55deg,#d44638_0_9px,#fff8e5_9px_16px,#234791_16px_25px,#fff8e5_25px_32px)] p-1 shadow-[0_1px_2px_#55290050,0_6px_14px_-5px_#42250966]">
      <RippleButton
        type="button"
        aria-pressed={stamped}
        rippleColor="#bc291d50"
        onClick={() => setStamped((value) => !value)}
        className="h-12 w-48 rounded-xs border-0 bg-[#fff9ea] font-mono text-sm font-bold tracking-[0.15em] text-[#224184] uppercase shadow-[inset_0_0_8px_#be94633d] focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-blue-500 [&_.animate-rippling]:border-4 [&_.animate-rippling]:border-double [&_.animate-rippling]:border-red-800"
      >
        <span className="flex items-center gap-3">
          <Plane
            aria-hidden="true"
            className={stamped ? "invisible" : undefined}
            size={21}
            fill="currentColor"
            strokeWidth={1.5}
          />
          Postmark
        </span>
      </RippleButton>
      {stamped && (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute -top-2 left-0 grid size-16 place-content-center justify-items-center rounded-full border-4 border-double border-current bg-[#fff9ea] font-mono text-[10px] font-bold tracking-widest text-[#b82b22] shadow-sm"
          initial={reduceMotion ? false : { scale: 1.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1, rotate: -16 }}
          transition={{ type: "spring", stiffness: 560, damping: 18 }}
        >
          AIR
          <Star size={15} fill="currentColor" />
          MAIL
        </motion.span>
      )}
    </div>
  )
}
