"use client"

import { useState } from "react"
import { Bookmark, Check } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"

import { ShimmerButton } from "@/registry/magicui/shimmer-button"

export default function ShimmerButtonTitanium() {
  const [saved, setSaved] = useState(false)
  const reduceMotion = useReducedMotion()
  return (
    <ShimmerButton
      type="button"
      shimmerColor="white"
      background="linear-gradient(120deg,#696e74,#fcfdff 26%,#8f9399 58%,#fff 76%,#676a70 98%)"
      shimmerDuration="1.9s"
      borderRadius="15px"
      shimmerSize="2px"
      className="isolate h-[52px] w-[180px] max-w-full border-0 p-(--cut) shadow-[0_0_0_1px_#42495070,0_2px_0_#787d85,0_4px_4px_#080f2030,0_10px_15px_-8px_#171c2580] transition-[scale,translate] duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-slate-500 motion-safe:hover:-translate-y-px motion-safe:active:scale-[.96] motion-reduce:transition-none motion-reduce:active:translate-y-0"
      aria-pressed={saved}
      aria-label="Bookmark"
      onClick={() => setSaved((value) => !value)}
    >
      <span
        className="relative isolate z-10 flex size-full items-center justify-center gap-2 overflow-hidden rounded-[calc(var(--radius)-var(--cut))] font-semibold tracking-tight text-[#21242a] text-shadow-[0_1px_#fff] group-aria-pressed:text-white group-aria-pressed:text-shadow-[0_1px_#17171d]"
        style={{
          background: saved
            ? "linear-gradient(#1c1f26,#474b53)"
            : "repeating-linear-gradient(0deg,#14244509 0 1px,transparent 1px 2px),linear-gradient(175deg,#f8fbff,#cdd1d8 47%,#babec6 53%,#eceef2 90%)",
          boxShadow: saved
            ? "inset 0 2px 7px #0009"
            : "inset 0 1px 1px #fff,inset 0 0 0 1px #fff9,inset 0 -2px 4px #666a7559",
        }}
      >
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 motion-reduce:hidden"
          initial={{ x: "-100%" }}
          animate={reduceMotion ? undefined : { x: "100%" }}
          transition={{
            duration: 1.7,
            repeat: Infinity,
            repeatDelay: 1.8,
            ease: "easeInOut",
          }}
          style={{
            background:
              "linear-gradient(112deg,transparent 25%,#fff9 45%,transparent 48%,#fffc 52%,#fff2 65%,transparent 68%)",
            opacity: saved ? 0.21 : 1,
          }}
        />
        {saved ? (
          <>
            <Check aria-hidden="true" size={19} strokeWidth={2.5} />
            Saved
          </>
        ) : (
          <>
            <Bookmark aria-hidden="true" size={18} strokeWidth={2.2} />
            Bookmark
          </>
        )}
      </span>
    </ShimmerButton>
  )
}
