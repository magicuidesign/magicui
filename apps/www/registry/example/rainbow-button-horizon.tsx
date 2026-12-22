"use client"

import { useEffect, useState, type PointerEvent } from "react"
import { ArrowRight } from "lucide-react"
import {
  motion,
  useAnimationFrame,
  useMotionTemplate,
  useReducedMotion,
  useSpring,
  type MotionStyle,
} from "motion/react"

import { cn } from "@/lib/utils"
import { RainbowButton } from "@/registry/magicui/rainbow-button"

const pose = (
  apex: number,
  air: number,
  reach: number,
  heat: number,
  glow: number
) => ({
  "--apex": `${apex}px`,
  "--air": `${air}px`,
  "--reach": `${reach}%`,
  "--heat": heat,
  "--glow": glow,
})

const sink = { type: "spring", stiffness: 700, damping: 42 } as const
const rise = {
  type: "spring",
  stiffness: 95,
  damping: 11,
  "--air": { type: "spring", stiffness: 70, damping: 5.5, velocity: 420 },
} as const
const set = { type: "spring", stiffness: 60, damping: 15 } as const

const poses = {
  rest: { ...pose(42, 18, 72, 0, 0.7), transition: set },
  hover: { ...pose(40, 20, 100, 0.2, 1), transition: set },
  press: { ...pose(45, 10, 17, 1, 0.75), transition: sink },
  dawn: { ...pose(8, 30, 120, 0.4, 1), transition: rise },
  pressDawn: { ...pose(17, 12, 24, 1, 0.75), transition: sink },
}

const planet = "circle at var(--turn) calc(var(--apex) + 260px)"
const sky = [
  "#ffe9b0 .06",
  "#ffab3d .17",
  "#ff4d4d .34",
  "#c026d3 .54",
  "#6a3dff .74",
  "#168cff80 .88",
  "transparent 1",
]
  .map((stop) => {
    const [color, height] = stop.split(" ")
    return `${color} calc(260px + var(--air)*${height})`
  })
  .join(",")
const limb = `radial-gradient(${planet},#050409 259px,#fff 260px,#fff 261px,${sky})`
const halo = `radial-gradient(circle at 50% calc(var(--apex) + 300px),transparent 256px,${sky})`
const beam =
  "radial-gradient(var(--reach) 300% at var(--sun) 50%,#000 25%,transparent)"
const above = `radial-gradient(${planet},transparent 263px,#000 274px)`
const below = `radial-gradient(${planet},#000 256px,transparent 260px)`

export default function RainbowButtonHorizon() {
  const [building, setBuilding] = useState(0)
  const [hovered, setHovered] = useState(false)
  const [pressed, setPressed] = useState(false)
  const reduceMotion = useReducedMotion()
  const position = useSpring(50, { stiffness: 120, damping: 20 })
  const sun = useMotionTemplate`${position}%`

  useAnimationFrame((time) => {
    if (reduceMotion || pressed || (hovered && !building)) return
    position.set(50 + 26 * Math.sin(time / (building ? 420 : 1800)))
  })

  useEffect(() => {
    if (!building) return
    const timer = setTimeout(() => setBuilding(0), 2400)
    return () => clearTimeout(timer)
  }, [building])

  function follow(event: PointerEvent<HTMLButtonElement>) {
    if (reduceMotion || (building && !pressed)) return
    const box = event.currentTarget.getBoundingClientRect()
    position.set((100 * (event.clientX - box.left)) / box.width)
  }

  let current: keyof typeof poses = hovered ? "hover" : "rest"
  if (building) current = "dawn"
  if (pressed) current = building ? "pressDawn" : "press"
  if (reduceMotion) current = building ? "hover" : "rest"

  return (
    <RainbowButton
      type="button"
      variant="outline"
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => {
        setHovered(false)
        setPressed(false)
      }}
      onPointerMove={follow}
      onPointerDown={(event) => {
        setPressed(true)
        follow(event)
      }}
      onPointerUp={() => setPressed(false)}
      onPointerCancel={() => setPressed(false)}
      onClick={() => setBuilding((count) => count + 1)}
      className="isolate h-[52px] w-[184px] max-w-full rounded-[16px] border-0 bg-none p-0 transition-[scale] duration-150 before:hidden focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-500 focus-visible:outline-solid active:opacity-100! motion-safe:active:scale-[.97] motion-reduce:transition-none dark:bg-none"
    >
      <motion.span
        className="absolute inset-0 rounded-[inherit] text-[15px] font-semibold tracking-[-0.01em] text-white [--turn:calc(50%+(var(--sun)-50%)*.4)]"
        style={{ "--sun": sun } as MotionStyle}
        variants={poses}
        initial={false}
        animate={current}
      >
        <span aria-hidden="true" className="absolute inset-0 -z-20">
          <span
            className="absolute -inset-x-6 -bottom-8 h-16 px-8 pt-5 pb-6"
            style={{ maskImage: beam, opacity: "var(--glow)" }}
          >
            <span className="block size-full bg-[linear-gradient(90deg,#6a3dff,#e02bd0,#ff4d4d,#ffb13d,#ff4d4d,#e02bd0,#6a3dff)] blur-[10px]" />
          </span>
          <span className="absolute inset-0 blur-[9px]">
            <span
              className="absolute -inset-x-8 -top-10 bottom-0"
              style={{ background: halo, maskImage: beam }}
            />
          </span>
        </span>
        <span
          aria-hidden="true"
          className="absolute inset-0 -z-10 overflow-hidden rounded-[inherit] bg-[linear-gradient(#1a1824,#060509)] shadow-[0_1px_3px_#0006]"
        >
          <span
            className="absolute inset-0"
            style={{ background: limb, maskImage: beam }}
          />
          <span
            className="absolute top-(--apex) left-(--sun) h-9 w-24 -translate-1/2 bg-[radial-gradient(closest-side,#fff_12%,#ffe9b0_24%,#ff7a3dcc_42%,#e02bd066_66%,transparent)] mix-blend-screen"
            style={{ opacity: "var(--heat)" }}
          />
          <span className="absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_1px_#ffffff1f,inset_0_1px_0_#ffffff59]" />
        </span>
        <span
          aria-hidden={building > 0}
          className={cn(
            "absolute inset-0 flex items-center justify-center gap-2 pb-1.5 transition-opacity duration-200 motion-reduce:[mask-image:none]!",
            building && "opacity-0"
          )}
          style={{ maskImage: above }}
        >
          Start building
          <ArrowRight aria-hidden="true" strokeWidth={2.4} />
        </span>
        <span
          aria-hidden={!building}
          className={cn(
            "absolute inset-0 grid place-items-center pt-1.5 transition-opacity duration-200 motion-reduce:[mask-image:none]! motion-reduce:pt-0 motion-reduce:pb-1",
            !building && "motion-reduce:opacity-0"
          )}
          style={{ maskImage: below }}
        >
          Building
        </span>
      </motion.span>
    </RainbowButton>
  )
}
