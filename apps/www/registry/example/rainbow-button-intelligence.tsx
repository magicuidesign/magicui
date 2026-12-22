"use client"

import { useEffect, useState } from "react"
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useSpring,
  type MotionValue,
} from "motion/react"

import { cn } from "@/lib/utils"
import { RainbowButton } from "@/registry/magicui/rainbow-button"

const spectrum =
  "conic-gradient(#ff9d2e,#ff4d6d 14%,#f043d8 28%,#8b5cff 42%,#2f7bff 56%,#2fd9ff 68%,#8b5cff 80%,#ff4d9a 90%,#ff9d2e)"

function Light({ angle }: { angle: MotionValue<number> }) {
  return (
    <span className="absolute inset-0 overflow-hidden rounded-full">
      <span className="absolute inset-y-0 left-1/2 aspect-square -translate-x-1/2 scale-x-[3.6]">
        <motion.span
          className="absolute -inset-1/4 rounded-full"
          style={{ background: spectrum, rotate: angle }}
        />
      </span>
    </span>
  )
}

export default function RainbowButtonIntelligence() {
  const [thinking, setThinking] = useState(false)
  const reduceMotion = useReducedMotion()
  const angle = useMotionValue(0)
  const speed = useSpring(60, { stiffness: 90, damping: 20 })

  useAnimationFrame((_, delta) => {
    if (!reduceMotion) {
      angle.set((angle.get() + (speed.get() * delta) / 1000) % 360)
    }
  })

  useEffect(() => {
    speed.set(thinking ? 420 : 60)
    if (!thinking) return
    const timer = setTimeout(() => setThinking(false), 2000)
    return () => clearTimeout(timer)
  }, [thinking, speed])

  return (
    <RainbowButton
      type="button"
      variant="outline"
      onClick={() => setThinking((value) => !value)}
      className="isolate h-[52px] w-[168px] max-w-full rounded-full border-0 bg-none p-0 transition-[scale] duration-150 before:hidden focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-500 focus-visible:outline-solid active:opacity-100 motion-safe:active:scale-[.97] motion-reduce:transition-none dark:bg-none"
    >
      <span aria-hidden="true" className="absolute inset-0 -z-10">
        <span className="absolute inset-x-1 top-1 -bottom-1.5 opacity-50 blur-[10px] transition-opacity duration-300 group-hover:opacity-90">
          <Light angle={angle} />
        </span>
        <Light angle={angle} />
        <span className="absolute inset-[1.5px] overflow-hidden rounded-full bg-[#08070d]/35">
          <motion.span
            className="absolute inset-x-1.5 inset-y-1 rounded-full bg-[#08070d] blur-[6px]"
            animate={
              reduceMotion
                ? undefined
                : { scaleX: [1, 0.95, 1], scaleY: [1, 0.86, 1] }
            }
            transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
          />
        </span>
        <span className="absolute inset-0 rounded-full shadow-[inset_0_1px_1px_#ffffffa6,inset_0_-1px_1px_#ffffff33]" />
      </span>
      <span className="grid text-[15px] font-semibold tracking-[-0.01em] text-white *:col-start-1 *:row-start-1 *:transition-[opacity,filter,translate] *:duration-200">
        <span
          className={cn(thinking && "-translate-y-2 opacity-0 blur-[3px]")}
          aria-hidden={thinking}
        >
          Ask AI
        </span>
        <span
          className={cn(!thinking && "translate-y-2 opacity-0 blur-[3px]")}
          aria-hidden={!thinking}
        >
          Thinking
        </span>
      </span>
    </RainbowButton>
  )
}
