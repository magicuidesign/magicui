"use client"

import type { PointerEvent } from "react"
import { NfcIcon } from "lucide-react"
import {
  motion,
  useMotionTemplate,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react"

import { Backlight } from "@/registry/magicui/backlight"

const SPRING = { stiffness: 160, damping: 22 }

export default function BacklightCard() {
  const reduceMotion = useReducedMotion()
  const x = useSpring(0.5, SPRING)
  const y = useSpring(0.5, SPRING)
  const shineOpacity = useSpring(0, SPRING)
  const rotateX = useTransform(y, [0, 1], [9, -9])
  const rotateY = useTransform(x, [0, 1], [-11, 11])
  const shineX = useTransform(x, [0, 1], [0, 100])
  const shineY = useTransform(y, [0, 1], [0, 100])
  const shine = useMotionTemplate`radial-gradient(circle at ${shineX}% ${shineY}%, #ffffff4d, transparent 55%)`

  const tilt = (event: PointerEvent<HTMLDivElement>) => {
    if (reduceMotion) return
    const box = event.currentTarget.getBoundingClientRect()
    x.set((event.clientX - box.left) / box.width)
    y.set((event.clientY - box.top) / box.height)
    shineOpacity.set(1)
  }

  const reset = () => {
    x.set(0.5)
    y.set(0.5)
    shineOpacity.set(0)
  }

  return (
    <div
      className="w-full max-w-sm touch-pan-y perspective-[1000px]"
      onPointerMove={tilt}
      onPointerLeave={reset}
    >
      <motion.div style={{ rotateX, rotateY }}>
        <Backlight blur={26} saturation={1.6}>
          <div className="relative flex aspect-[1.586] flex-col justify-between overflow-hidden rounded-[20px] bg-[#2a1b6b] bg-[radial-gradient(90%_120%_at_0%_100%,#ff6a4d,transparent_60%),radial-gradient(80%_110%_at_100%_100%,#e83e9c,transparent_65%),radial-gradient(90%_120%_at_100%_0%,#3f7bff,transparent_60%)] p-6 text-white">
            <motion.div
              className="absolute inset-0"
              style={{ background: shine, opacity: shineOpacity }}
            />
            <div className="relative flex items-center justify-between">
              <span className="text-lg font-semibold tracking-tight">
                Lumen
              </span>
              <NfcIcon className="size-6" aria-hidden="true" />
            </div>
            <div className="relative">
              <p className="font-mono text-lg tracking-[0.12em]">
                •••• •••• •••• 4218
              </p>
              <div className="mt-3 flex justify-between text-sm">
                <span>Ada Moreno</span>
                <span className="tabular-nums">09/29</span>
              </div>
            </div>
          </div>
        </Backlight>
      </motion.div>
    </div>
  )
}
