"use client"

import { useState, type PointerEvent } from "react"
import { ArrowRight } from "lucide-react"
import {
  motion,
  useAnimationFrame,
  useMotionTemplate,
  useReducedMotion,
  useSpring,
} from "motion/react"

import { RainbowButton } from "@/registry/magicui/rainbow-button"

const atmosphere =
  "radial-gradient(ellipse 78% 100% at 50% 100%,#040308 65%,#fff 66%,#fff3c4 67%,#ffb13d 69.5%,#ff4d4d 74%,#e02bd0 80%,#6a3dff 87%,#168cff80 94%,transparent)"

export default function RainbowButtonHorizon() {
  const [sunrise, setSunrise] = useState(0)
  const [hovered, setHovered] = useState(false)
  const reduceMotion = useReducedMotion()
  const sun = useSpring(50, { stiffness: 90, damping: 20 })
  const light = useMotionTemplate`radial-gradient(78% 200% at ${sun}% 100%,#000 30%,transparent)`

  useAnimationFrame((time) => {
    if (!hovered && !reduceMotion) sun.set(50 + 24 * Math.sin(time / 1800))
  })

  function follow(event: PointerEvent<HTMLButtonElement>) {
    if (reduceMotion) return
    const box = event.currentTarget.getBoundingClientRect()
    sun.set((100 * (event.clientX - box.left)) / box.width)
  }

  return (
    <RainbowButton
      type="button"
      variant="outline"
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onPointerMove={follow}
      onClick={() => setSunrise((value) => value + 1)}
      className="isolate h-[52px] w-[184px] max-w-full rounded-[16px] border-0 bg-none p-0 transition-[scale] duration-150 before:hidden focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-500 focus-visible:outline-solid motion-safe:active:scale-[.97] motion-reduce:transition-none dark:bg-none"
    >
      <motion.span
        aria-hidden="true"
        className="absolute -inset-x-4 -bottom-7 -z-20 h-14 px-7 pt-4 pb-5"
        style={{ maskImage: light }}
      >
        <span className="block size-full bg-[linear-gradient(90deg,#6a3dff,#e02bd0,#ff4d4d,#ffb13d,#ff4d4d,#e02bd0,#6a3dff)] opacity-60 blur-[9px] transition-opacity duration-300 group-hover:opacity-100" />
      </motion.span>
      <span
        aria-hidden="true"
        className="absolute inset-0 -z-10 overflow-hidden rounded-[inherit] bg-[linear-gradient(#1a1824,#060509)] shadow-[0_1px_3px_#0006]"
      >
        <motion.span
          className="absolute inset-x-0 top-0 -bottom-1 transition-[translate] duration-500 ease-out motion-safe:group-hover:-translate-y-0.5"
          style={{ maskImage: light }}
        >
          <motion.span
            key={sunrise}
            className="absolute inset-x-[-10%] top-[46%] h-full origin-bottom"
            style={{ background: atmosphere }}
            initial={
              sunrise && !reduceMotion ? { scaleY: 1.3, scaleX: 1.12 } : false
            }
            animate={{ scaleY: 1, scaleX: 1 }}
            transition={{ duration: 0.65, ease: [0.23, 1, 0.32, 1] }}
          />
        </motion.span>
        <span className="absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_1px_#ffffff1f,inset_0_1px_0_#ffffff59]" />
      </span>
      <span className="flex -translate-y-0.5 items-center gap-2 text-[15px] font-semibold tracking-[-0.01em] text-white text-shadow-[0_1px_3px_#000c]">
        Start building
        <ArrowRight
          aria-hidden="true"
          strokeWidth={2.4}
          className="transition-transform motion-safe:group-hover:translate-x-0.5"
        />
      </span>
    </RainbowButton>
  )
}
