"use client"

import { useRef } from "react"

import { AnimatedBeam } from "@/registry/magicui/animated-beam"

const node =
  "relative z-10 grid size-10 shrink-0 place-items-center rounded-full border bg-background shadow-sm ring-4 ring-foreground/5 after:size-2.5 after:rounded-full after:bg-foreground"

export default function AnimatedBeamDemo() {
  const containerRef = useRef<HTMLDivElement>(null)
  const topRef = useRef<HTMLDivElement>(null)
  const middleRef = useRef<HTMLDivElement>(null)
  const bottomRef = useRef<HTMLDivElement>(null)
  const hubRef = useRef<HTMLDivElement>(null)
  const outputRef = useRef<HTMLDivElement>(null)

  return (
    <div
      className="relative flex h-60 w-full max-w-md items-center justify-between"
      ref={containerRef}
    >
      <div className="flex flex-col gap-8">
        <div className={node} ref={topRef} />
        <div className={node} ref={middleRef} />
        <div className={node} ref={bottomRef} />
      </div>
      <div
        ref={hubRef}
        className="bg-foreground ring-foreground/10 after:bg-background absolute left-1/2 z-10 grid size-14 -translate-x-1/2 place-items-center rounded-full shadow-lg ring-4 after:size-4 after:rotate-45 after:rounded-xs"
      />
      <div className={node} ref={outputRef} />
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={topRef}
        toRef={hubRef}
        duration={3}
      />
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={middleRef}
        toRef={hubRef}
        duration={3}
        delay={0.18}
      />
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={bottomRef}
        toRef={hubRef}
        duration={3}
        delay={0.36}
      />
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={hubRef}
        toRef={outputRef}
        duration={3}
        delay={0.36}
        pathWidth={3}
        gradientStartColor="#38bdf8"
        gradientStopColor="#8b5cf6"
      />
    </div>
  )
}
