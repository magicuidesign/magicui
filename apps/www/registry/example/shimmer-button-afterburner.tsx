"use client"

import { useState } from "react"
import { motion, useReducedMotion } from "motion/react"

import { ShimmerButton } from "@/registry/magicui/shimmer-button"

export default function ShimmerButtonAfterburner() {
  const [boost, setBoost] = useState(0)
  const reduceMotion = useReducedMotion()
  return (
    <ShimmerButton
      type="button"
      shimmerColor="#ffffc9"
      background="linear-gradient(160deg,#ffba57,#ff6a0a 55%,#ec3700)"
      shimmerDuration="1.25s"
      borderRadius="14px"
      shimmerSize="2px"
      className="isolate h-[52px] w-[180px] max-w-full border-0 p-(--cut) shadow-[0_3px_0_#b03006,0_4px_4px_#671a004d,0_11px_21px_-8px_#ff5900cf] transition-[scale,translate] duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-600 motion-safe:hover:-translate-y-px motion-safe:active:scale-[.96] motion-reduce:transition-none motion-reduce:active:translate-y-0"
      onClick={() => setBoost((count) => count + 1)}
    >
      <span className="relative isolate z-10 flex size-full items-center justify-center overflow-hidden rounded-[calc(var(--radius)-var(--cut))] bg-[linear-gradient(#ff9031,#ff5205_50%,#db3100_51%,#ff6815)] text-lg font-bold tracking-tight text-white italic shadow-[inset_0_1px_1px_#ffea9a,inset_0_-2px_4px_#ffb64b] text-shadow-[0_1px_2px_#962606c9]">
        <span
          aria-hidden="true"
          className="absolute inset-x-[5px] inset-y-1.5 rounded-lg bg-[repeating-linear-gradient(112deg,#83100040_0_3px,#ffde8c55_3px_4px,transparent_4px_7px)] [mask-image:linear-gradient(90deg,black,transparent_23%,transparent_77%,black)]"
        />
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
              "linear-gradient(112deg,transparent 25%,#fff5 45%,transparent 48%,#fff5 52%,transparent 68%)",
          }}
        />
        <motion.span
          key={boost}
          className="flex items-center gap-2"
          animate={
            boost && !reduceMotion ? { x: [0, -8, 150, -150, 0] } : undefined
          }
          transition={{
            duration: 0.55,
            times: [0, 0.1, 0.42, 0.43, 1],
            ease: "easeOut",
          }}
        >
          Boost
          <span aria-hidden="true" className="flex -skew-x-[9deg] -space-x-0.5">
            {[0, 0.12, 0.24].map((delay) => (
              <motion.span
                key={delay}
                className="h-[15px] w-[11px] bg-white [clip-path:polygon(0_0,48%_0,100%_50%,48%_100%,0_100%,52%_50%)]"
                animate={
                  reduceMotion
                    ? undefined
                    : { opacity: [0.52, 1, 0.52], x: [0, 2, 0] }
                }
                transition={{
                  duration: 1,
                  delay,
                  repeat: Infinity,
                  repeatDelay: 0.45,
                }}
              />
            ))}
          </span>
        </motion.span>
      </span>
    </ShimmerButton>
  )
}
