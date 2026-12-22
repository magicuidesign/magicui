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
  glow: number,
  lift: number
) => ({
  "--apex": `${apex}px`,
  "--air": `${air}px`,
  "--reach": `${reach}%`,
  "--heat": heat,
  "--glow": glow,
  "--lift": `${lift}px`,
})

const sink = { type: "spring", stiffness: 500, damping: 40 } as const
const rise = { type: "spring", stiffness: 110, damping: 16 } as const
const set = { type: "spring", stiffness: 60, damping: 15 } as const

const poses = {
  rest: { ...pose(42, 15, 80, 0.35, 0.6, 9), transition: set },
  hover: { ...pose(40, 17, 110, 0.55, 0.85, 9), transition: set },
  press: { ...pose(45, 11, 26, 1, 0.5, 9), transition: sink },
  dawn: { ...pose(11, 26, 130, 0.8, 1, -7), transition: rise },
  pressDawn: { ...pose(16, 15, 34, 1, 0.7, -4), transition: sink },
}

const planet = "circle at 50% calc(var(--apex) + 420px)"
const sky = [
  "#ffe9b0 .05",
  "#ffab3d .16",
  "#ff4d4d .33",
  "#d026c9 .52",
  "#6a3dffcc .73",
  "#3b6bff55 .88",
  "transparent 1",
]
  .map((stop) => {
    const [color, height] = stop.split(" ")
    return `${color} calc(420px + var(--air)*${height})`
  })
  .join(",")
const limb = `radial-gradient(${planet},transparent 419.3px,#fff 420px,#fff 420.8px,${sky})`
const beam =
  "radial-gradient(var(--reach) 400% at var(--sun) 50%,#000 25%,#0004)"
const above = `radial-gradient(${planet},transparent 422px,#000 432px)`
const below = `radial-gradient(${planet},#000 417px,transparent 420px)`
const day = `radial-gradient(${planet},transparent 419.5px,#000 420.5px)`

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
        className="absolute inset-0 rounded-[inherit] text-[15px] font-semibold tracking-[-0.01em] text-white"
        style={{ "--sun": sun } as MotionStyle}
        variants={poses}
        initial={false}
        animate={current}
      >
        <span
          aria-hidden="true"
          className="absolute inset-x-1.5 inset-y-1 -z-20 translate-y-(--lift) rounded-[inherit] bg-[radial-gradient(70%_140%_at_var(--sun)_50%,#ffb13d,#ff4d4d_30%,#d026c9_60%,#6a3dff)] blur-[11px]"
          style={{ opacity: "var(--glow)" }}
        />
        <span
          aria-hidden="true"
          className="absolute inset-0 -z-10 overflow-hidden rounded-[inherit] bg-[linear-gradient(#1a1824,#060509)] shadow-[0_1px_3px_#0006]"
        >
          <span
            className="absolute inset-0"
            style={{ background: limb, maskImage: beam }}
          />
          <span className="absolute inset-0" style={{ maskImage: day }}>
            <span
              className="absolute top-(--apex) left-(--sun) h-7 w-28 -translate-1/2 bg-[radial-gradient(closest-side,#fff_10%,#fff3cfdd_22%,#ffb13d88_48%,transparent)]"
              style={{ opacity: "var(--heat)" }}
            />
          </span>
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
