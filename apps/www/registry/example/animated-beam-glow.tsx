"use client"

import { useRef } from "react"

import { AnimatedBeam } from "@/registry/magicui/animated-beam"

const node =
  "relative z-10 grid size-10 shrink-0 place-items-center rounded-full border bg-background shadow-sm ring-4 ring-foreground/5 after:size-2.5 after:rounded-full after:bg-foreground"

export default function AnimatedBeamGlow() {
  const containerRef = useRef<HTMLDivElement>(null)
  const fromRef = useRef<HTMLDivElement>(null)
  const toRef = useRef<HTMLDivElement>(null)
  const beam = {
    containerRef,
    fromRef,
    toRef,
    curvature: 64,
    duration: 2.8,
    gradientStartColor: "#22d3ee",
    gradientStopColor: "#8b5cf6",
  }

  return (
    <div
      className="relative flex h-36 w-full max-w-md items-center justify-between"
      ref={containerRef}
    >
      <div className={node} ref={fromRef} />
      <div className={node} ref={toRef} />
      <AnimatedBeam
        {...beam}
        className="blur-sm"
        pathWidth={10}
        pathOpacity={0}
      />
      <AnimatedBeam
        {...beam}
        pathWidth={2}
        pathColor="currentColor"
        pathOpacity={0.18}
      />
    </div>
  )
}
