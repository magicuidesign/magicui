"use client"

import { useRef } from "react"
import { motion, useReducedMotion } from "motion/react"

import { AnimatedBeam } from "@/registry/magicui/animated-beam"

const node =
  "relative z-10 grid size-10 shrink-0 place-items-center rounded-full border bg-background shadow-sm ring-4 ring-foreground/5 after:size-2.5 after:rounded-full after:bg-foreground"

export default function AnimatedBeamResponsive() {
  const containerRef = useRef<HTMLDivElement>(null)
  const fromRef = useRef<HTMLDivElement>(null)
  const toRef = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()

  return (
    <div className="flex w-full max-w-md justify-center">
      <motion.div
        ref={containerRef}
        className="relative flex h-40 items-center justify-between rounded-xl border border-dashed px-3"
        initial={false}
        style={{ width: "100%" }}
        whileInView={
          reducedMotion
            ? undefined
            : {
                width: "60%",
                transition: {
                  duration: 1.6,
                  repeat: Infinity,
                  repeatType: "reverse",
                  repeatDelay: 1.2,
                  ease: "easeInOut",
                },
              }
        }
      >
        <div className={node} ref={fromRef} />
        <div className={node} ref={toRef} />
        <AnimatedBeam
          containerRef={containerRef}
          fromRef={fromRef}
          toRef={toRef}
          curvature={84}
          duration={2.5}
        />
      </motion.div>
    </div>
  )
}
