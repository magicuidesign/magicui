"use client"

import { useEffect, useRef, useState } from "react"
import { useInView, useReducedMotion } from "motion/react"

import { AnimatedBeam } from "@/registry/magicui/animated-beam"

const node =
  "relative z-10 grid size-10 shrink-0 place-items-center rounded-full border bg-background shadow-sm ring-4 ring-foreground/5 after:size-2.5 after:rounded-full after:bg-foreground data-[active=true]:bg-foreground data-[active=true]:after:bg-background"

const destinations = ["top", "middle", "bottom"]

export default function AnimatedBeamRouting() {
  const containerRef = useRef<HTMLDivElement>(null)
  const fromRef = useRef<HTMLDivElement>(null)
  const toRef = useRef<HTMLDivElement>(null)
  const [target, setTarget] = useState(0)
  const inView = useInView(containerRef)
  const reducedMotion = useReducedMotion()
  const active = destinations.at(target)

  useEffect(() => {
    if (!inView || reducedMotion) return

    const timer = window.setInterval(() => {
      setTarget((current) => (current + 1) % destinations.length)
    }, 1800)
    return () => window.clearInterval(timer)
  }, [inView, reducedMotion])

  return (
    <div
      ref={containerRef}
      className="relative flex h-56 w-full max-w-md items-center justify-between"
    >
      <div className={node} ref={fromRef} />
      <div className="flex flex-col gap-8">
        {destinations.map((name) => (
          <div
            key={name}
            ref={active === name ? toRef : null}
            data-active={active === name}
            className={node}
          />
        ))}
      </div>
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={fromRef}
        toRef={toRef}
        key={inView ? target : "idle"}
        duration={1.8}
        repeat={0}
      />
    </div>
  )
}
