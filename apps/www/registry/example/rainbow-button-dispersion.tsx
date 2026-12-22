"use client"

import { useRef, useState, type MouseEvent, type PointerEvent } from "react"
import { ArrowUpRight } from "lucide-react"
import {
  motion,
  useAnimationFrame,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react"

import { RainbowButton } from "@/registry/magicui/rainbow-button"

const warm = ["#ff2d55", "#ffb020", "#3dff9e"]
const cool = ["#5b3dff", "#1aa0ff", "#2ff3e0"]

function fringe(angle: number) {
  const x = Math.cos(angle)
  const y = Math.sin(angle) * 0.7
  const side = (colors: string[], sign: number) =>
    colors.map((color, i) => {
      const reach = sign * (4 + i * 3.5)
      return `inset ${(x * reach).toFixed(2)}px ${(y * reach).toFixed(2)}px ${4 + i * 2}px ${-1.5 - i}px ${color}`
    })
  return [...side(warm, 1), ...side(cool, -1)].join(",")
}

export default function RainbowButtonDispersion() {
  const [flash, setFlash] = useState({ id: 0, x: 0, y: 0 })
  const reduceMotion = useReducedMotion()
  const target = useRef(0.4)
  const hovered = useRef(false)
  const angle = useSpring(0.4, { stiffness: 70, damping: 18 })
  const boxShadow = useTransform(angle, fringe)

  useAnimationFrame((time) => {
    if (hovered.current || reduceMotion) return
    target.current = 0.4 + 0.6 * Math.sin(time / 1700)
    angle.set(target.current)
  })

  function follow(event: PointerEvent<HTMLButtonElement>) {
    if (reduceMotion) return
    hovered.current = true
    const box = event.currentTarget.getBoundingClientRect()
    const next = Math.atan2(
      event.clientY - box.top - box.height / 2,
      event.clientX - box.left - box.width / 2
    )
    const turn = next - target.current
    target.current += Math.atan2(Math.sin(turn), Math.cos(turn))
    angle.set(target.current)
  }

  function refract(event: MouseEvent<HTMLButtonElement>) {
    const box = event.currentTarget.getBoundingClientRect()
    const keyboard = event.detail === 0
    setFlash(({ id }) => ({
      id: id + 1,
      x: keyboard ? box.width / 2 : event.clientX - box.left,
      y: keyboard ? box.height / 2 : event.clientY - box.top,
    }))
  }

  return (
    <RainbowButton
      type="button"
      variant="outline"
      onPointerMove={follow}
      onPointerLeave={() => {
        hovered.current = false
      }}
      onClick={refract}
      className="isolate h-14 w-[164px] max-w-full rounded-full border-0 bg-none p-0 text-zinc-950 shadow-[0_0_0_1px_#0f172a14,0_1px_2px_#0f172a33,0_14px_24px_-12px_#4338ca66] transition-[scale] duration-150 before:hidden focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-500 focus-visible:outline-solid motion-safe:active:scale-[.97] motion-reduce:transition-none dark:bg-none dark:text-white"
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 -z-10 overflow-hidden rounded-full bg-[linear-gradient(#ffffffcc,#eef2f9aa)] backdrop-blur-md dark:bg-[linear-gradient(#ffffff1f,#ffffff08)]"
      >
        <motion.span
          className="absolute inset-0 rounded-full"
          style={{ boxShadow }}
        />
        {flash.id > 0 && !reduceMotion && (
          <motion.span
            key={flash.id}
            className="absolute size-[360px] -translate-1/2 rounded-full bg-[radial-gradient(closest-side,transparent_80%,#5b3dff_84%,#1aa0ff_87%,#3dff9e_90%,#ffb020_93%,#ff2d55_96%,transparent)]"
            style={{ left: flash.x, top: flash.y }}
            initial={{ scale: 0.05, opacity: 0.75 }}
            animate={{ scale: 1, opacity: 0 }}
            transition={{ duration: 0.65, ease: "easeOut" }}
          />
        )}
        <span className="absolute inset-0 bg-[radial-gradient(ellipse_55%_60%_at_50%_0%,#fff,transparent)] dark:opacity-20" />
        <span className="absolute inset-0 rounded-full shadow-[inset_0_0_0_1px_#ffffff80,inset_0_1px_1px_#fff]" />
      </span>
      <span className="flex items-center gap-1.5 text-base font-semibold tracking-[-0.015em]">
        Explore
        <ArrowUpRight
          aria-hidden="true"
          strokeWidth={2.4}
          className="transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
        />
      </span>
    </RainbowButton>
  )
}
