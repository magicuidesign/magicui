"use client"

import { useState } from "react"
import { motion, useReducedMotion } from "motion/react"

import { RippleButton } from "@/registry/magicui/ripple-button"

export default function RippleButtonArcade() {
  const [coins, setCoins] = useState(0)
  const reduceMotion = useReducedMotion()

  return (
    <div className="relative">
      <RippleButton
        type="button"
        rippleColor="transparent"
        duration="650ms"
        onClick={() => setCoins((count) => count + 1)}
        className="h-12 w-48 max-w-[calc(100vw-2rem)] rounded-none border-0 bg-[#ffb61d] font-mono text-lg font-black tracking-tight text-[#391443] uppercase shadow-[inset_0_4px_#fff09b,inset_4px_0_#ffd34f,inset_-4px_0_#ff9a24,inset_0_-4px_#ff8c22,0_4px_#c14a28,-4px_0_#391443,4px_0_#391443,0_-4px_#391443,-4px_4px_#391443,4px_4px_#391443,0_8px_#391443,0_18px_16px_-4px_#39144459] [-webkit-text-stroke:0.6px] hover:bg-[#ffc940] focus-visible:outline-2 focus-visible:outline-offset-[12px] focus-visible:outline-amber-500 active:shadow-[inset_0_4px_#e07a1c,inset_4px_0_#ffa52e,inset_-4px_0_#ffa52e,-4px_0_#391443,4px_0_#391443,0_-4px_#391443,0_4px_#391443] motion-safe:active:translate-y-1 [&_.animate-rippling]:rotate-45 [&_.animate-rippling]:rounded-none [&_.animate-rippling]:border-[12px] [&_.animate-rippling]:border-[#fffbd6] [&_.animate-rippling]:shadow-[inset_0_0_0_10px_#ffe066,inset_0_0_0_18px_#ffd23f80] [&_.animate-rippling]:[animation-timing-function:steps(12)]"
      >
        <span className="flex items-center gap-2">
          <motion.svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className="size-7"
            shapeRendering="crispEdges"
            animate={reduceMotion ? undefined : { rotateY: coins * 360 }}
            transition={{ duration: 0.45 }}
          >
            <title>Coin</title>
            <path
              fill="currentColor"
              d="M5 0h6v1h2v2h2v2h1v6h-1v2h-2v2h-2v1H5v-1H3v-2H1v-2H0V5h1V3h2V1h2z"
            />
            <path
              fill="#ffef58"
              d="M5 2h6v1h2v2h1v6h-1v2h-2v1H5v-1H3v-2H2V5h1V3h2z"
            />
            <path fill="#f77b13" d="M7 4h2v8H7zM3 11h2v2H3zM5 13h6v1H5z" />
            <path fill="white" d="M4 4h2v2H4zM6 3h4v1H6z" />
          </motion.svg>
          <span aria-live="polite">
            {coins ? `Coins ×${coins}` : "Coin up"}
          </span>
        </span>
      </RippleButton>
      {coins > 0 && !reduceMotion && (
        <motion.span
          key={coins}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 font-mono text-xl font-black text-[#ffdc32] [text-shadow:-2px_0_#391443,2px_0_#391443,0_-2px_#391443,0_2px_#391443,0_4px_#391443]"
          initial={{ opacity: 0 }}
          animate={{ y: [0, -40, -36, -36], opacity: [0, 1, 1, 0] }}
          transition={{ duration: 0.75 }}
        >
          +1
        </motion.span>
      )}
    </div>
  )
}
