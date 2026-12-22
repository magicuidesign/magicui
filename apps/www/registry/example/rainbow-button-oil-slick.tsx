"use client"

import { useState, type MouseEvent, type PointerEvent } from "react"
import { motion, useReducedMotion, useSpring } from "motion/react"

import { RainbowButton } from "@/registry/magicui/rainbow-button"

const ramp = [
  "06050f",
  "2410a8",
  "7a1fff",
  "ff2fa8",
  "ff7a45",
  "ffe08a",
  "ff4fa0",
  "5a18d8",
  "0a0828",
  "0a48e8",
  "12c8ff",
  "7dffd0",
  "0a86d0",
  "120a50",
]
const channel = (offset: number) =>
  [...ramp, ...ramp]
    .map((hex) =>
      (Number.parseInt(hex.slice(offset, offset + 2), 16) / 255).toFixed(2)
    )
    .join(" ")

const film = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="140"><filter id="f" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".005 .02" numOctaves="2" seed="8"/><feColorMatrix values="1.8 0 0 0 -.4 1.8 0 0 0 -.4 1.8 0 0 0 -.4 0 0 0 0 1"/><feComponentTransfer><feFuncR type="table" tableValues="${channel(0)}"/><feFuncG type="table" tableValues="${channel(2)}"/><feFuncB type="table" tableValues="${channel(4)}"/></feComponentTransfer><feGaussianBlur stdDeviation="1.2"/></filter><rect width="420" height="140" filter="url(#f)"/></svg>`
)}")`

export default function RainbowButtonOilSlick() {
  const [drop, setDrop] = useState({ id: 0, x: 0, y: 0 })
  const reduceMotion = useReducedMotion()
  const x = useSpring(0, { stiffness: 80, damping: 18 })
  const y = useSpring(0, { stiffness: 80, damping: 18 })

  function tilt(event: PointerEvent<HTMLButtonElement>) {
    if (reduceMotion) return
    const box = event.currentTarget.getBoundingClientRect()
    x.set(((event.clientX - box.left) / box.width - 0.5) * -70)
    y.set(((event.clientY - box.top) / box.height - 0.5) * -36)
  }

  function ripple(event: MouseEvent<HTMLButtonElement>) {
    const box = event.currentTarget.getBoundingClientRect()
    const keyboard = event.detail === 0
    setDrop(({ id }) => ({
      id: id + 1,
      x: keyboard ? box.width / 2 : event.clientX - box.left,
      y: keyboard ? box.height / 2 : event.clientY - box.top,
    }))
  }

  return (
    <RainbowButton
      type="button"
      variant="outline"
      onPointerMove={tilt}
      onPointerLeave={() => {
        x.set(0)
        y.set(0)
      }}
      onClick={ripple}
      className="isolate h-[54px] w-[190px] max-w-full rounded-[18px] border-0 bg-none p-0 shadow-[0_2px_3px_#0b061860,0_10px_24px_-8px_#6d28d9aa,0_4px_18px_-6px_#0891b2aa] transition-[scale] duration-150 before:hidden focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-500 focus-visible:outline-solid motion-safe:active:scale-[.97] motion-reduce:transition-none dark:bg-none"
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 -z-10 overflow-hidden rounded-[inherit] bg-[#07050d]"
      >
        <motion.span
          className="absolute -inset-x-[60px] -inset-y-[40px]"
          style={{ x, y }}
        >
          <motion.span
            className="absolute inset-0 bg-cover"
            style={{ backgroundImage: film }}
            animate={
              reduceMotion
                ? undefined
                : { x: [-18, 18], y: [10, -10], rotate: [-3, 3] }
            }
            transition={{
              duration: 7,
              repeat: Infinity,
              repeatType: "reverse",
              ease: "easeInOut",
            }}
          />
        </motion.span>
        {drop.id > 0 && !reduceMotion && (
          <motion.span
            key={drop.id}
            className="absolute size-[380px] -translate-1/2 rounded-full bg-[radial-gradient(closest-side,transparent_66%,#2410a8_72%,#12c8ff_78%,#ff2fa8_84%,#ffe08a_89%,transparent_93%)] mix-blend-screen"
            style={{ left: drop.x, top: drop.y }}
            initial={{ scale: 0.05, opacity: 0.9 }}
            animate={{ scale: 1, opacity: 0 }}
            transition={{ duration: 0.65, ease: "easeOut" }}
          />
        )}
        <span className="absolute inset-0 bg-[radial-gradient(ellipse_48%_46%_at_50%_50%,#08041ccc,#08041c99_55%,transparent)]" />
        <span className="absolute inset-0 rounded-[inherit] bg-[linear-gradient(#ffffff3d,transparent_42%)] shadow-[inset_0_1px_1px_#ffffffd9,inset_0_0_0_1px_#ffffff33,inset_0_-6px_10px_-4px_#000]" />
      </span>
      <span className="text-[15px] font-semibold tracking-[-0.01em] text-white text-shadow-[0_1px_3px_#000]">
        Upgrade to Pro
      </span>
    </RainbowButton>
  )
}
