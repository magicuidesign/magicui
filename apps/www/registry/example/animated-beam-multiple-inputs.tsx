"use client"

import { useRef } from "react"

import { cn } from "@/lib/utils"
import { AnimatedBeam } from "@/registry/magicui/animated-beam"

const node =
  "relative z-10 grid size-10 shrink-0 place-items-center rounded-full border bg-background shadow-sm ring-4 ring-foreground/5 after:size-2.5 after:rounded-full after:bg-foreground"

export default function AnimatedBeamMultipleInputs({
  className,
}: {
  className?: string
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const hubRef = useRef<HTMLDivElement>(null)
  const topRef = useRef<HTMLDivElement>(null)
  const middleRef = useRef<HTMLDivElement>(null)
  const bottomRef = useRef<HTMLDivElement>(null)

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative flex h-60 w-full max-w-md items-center justify-between px-2",
        className
      )}
    >
      <div className="flex flex-col gap-8">
        <div className={node} ref={topRef} />
        <div className={node} ref={middleRef} />
        <div className={node} ref={bottomRef} />
      </div>
      <div
        className="bg-foreground ring-foreground/10 after:bg-background relative z-10 grid size-12 place-items-center rounded-full shadow-md ring-4 after:size-3 after:rounded-full"
        ref={hubRef}
      />
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={topRef}
        toRef={hubRef}
        duration={2.5}
      />
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={middleRef}
        toRef={hubRef}
        duration={2.5}
        delay={0.25}
      />
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={bottomRef}
        toRef={hubRef}
        duration={2.5}
        delay={0.5}
      />
    </div>
  )
}
