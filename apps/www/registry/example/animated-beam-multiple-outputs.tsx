"use client"

import { useRef } from "react"

import { cn } from "@/lib/utils"
import { AnimatedBeam } from "@/registry/magicui/animated-beam"

const node =
  "relative z-10 grid size-10 shrink-0 place-items-center rounded-full border bg-background shadow-sm ring-4 ring-foreground/5 after:size-2.5 after:rounded-full after:bg-foreground"

export default function AnimatedBeamMultipleOutputs({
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
      <div
        className="bg-foreground ring-foreground/10 after:bg-background relative z-10 grid size-12 place-items-center rounded-full shadow-md ring-4 after:size-3 after:rounded-full"
        ref={hubRef}
      />
      <div className="flex flex-col gap-8">
        <div className={node} ref={topRef} />
        <div className={node} ref={middleRef} />
        <div className={node} ref={bottomRef} />
      </div>
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={hubRef}
        toRef={topRef}
        duration={2.5}
      />
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={hubRef}
        toRef={middleRef}
        duration={2.5}
      />
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={hubRef}
        toRef={bottomRef}
        duration={2.5}
      />
    </div>
  )
}
