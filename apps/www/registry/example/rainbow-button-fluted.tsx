"use client"

import { useState } from "react"
import { motion, useReducedMotion } from "motion/react"

import { RainbowButton } from "@/registry/magicui/rainbow-button"

const spectrum =
  "linear-gradient(90deg,#ff4f1f,#ee1670 14%,#9a22f5 30%,#2f50ff 42%,#0092d6 50%,#2f50ff 58%,#9a22f5 70%,#ee1670 86%,#ff4f1f)"
const ribs = Array.from({ length: 19 }, (_, index) => index)

export default function RainbowButtonFluted() {
  const [wave, setWave] = useState({ id: 0, from: 9 })
  const reduceMotion = useReducedMotion()

  return (
    <RainbowButton
      type="button"
      variant="outline"
      onClick={(event) => {
        const box = event.currentTarget.getBoundingClientRect()
        const from =
          event.detail === 0
            ? 9
            : Math.floor(((event.clientX - box.left) / box.width) * ribs.length)
        setWave(({ id }) => ({ id: id + 1, from }))
      }}
      className="isolate h-[54px] w-[190px] max-w-full rounded-[16px] border-0 bg-none p-0 shadow-[0_1px_2px_#1e0a4d80] transition-[scale] duration-150 [--speed:9s] before:bottom-[-12%] before:-z-20 before:h-1/2 before:w-[86%] before:bg-[linear-gradient(90deg,#ff5a1f,#f5177f,#8a2bff,#2a55ff,#00a5d8,#2a55ff,#8a2bff,#f5177f,#ff5a1f)] before:opacity-55 before:transition-opacity before:duration-300 hover:before:opacity-90 focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-500 focus-visible:outline-solid motion-safe:active:scale-[.97] motion-reduce:transition-none dark:bg-none"
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 -z-10 flex overflow-hidden rounded-[inherit]"
      >
        {ribs.map((rib) => (
          <span key={rib} className="relative flex-1 overflow-hidden">
            <motion.span
              className="absolute inset-y-0 left-0 w-[1500%]"
              style={{ background: `${spectrum} 0 0 / 33.334% 100%` }}
              initial={{ x: `${rib * -1.5}%` }}
              animate={
                reduceMotion ? undefined : { x: `${rib * -1.5 - 33.334}%` }
              }
              transition={{ duration: 9, repeat: Infinity, ease: "linear" }}
            />
            <span className="absolute inset-0 bg-[linear-gradient(90deg,#ffffff80,#ffffff14_22%,transparent_50%,#0a003340)]" />
            {wave.id > 0 && !reduceMotion && (
              <motion.span
                key={wave.id}
                className="absolute inset-0 bg-white"
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 0.2, 0] }}
                transition={{
                  duration: 0.32,
                  delay: Math.abs(rib - wave.from) * 0.022,
                }}
              />
            )}
          </span>
        ))}
        <span className="absolute inset-0 bg-[radial-gradient(ellipse_50%_65%_at_50%_50%,#4a006633,#4a00661f_60%,transparent)]" />
        <span className="absolute inset-0 rounded-[inherit] bg-[linear-gradient(#ffffff59,transparent_40%,#0a003340)] shadow-[inset_0_1px_1px_#fff,inset_0_0_0_1px_#ffffff4d]" />
      </span>
      <span className="text-[15px] font-semibold tracking-[-0.01em] text-white text-shadow-[0_1px_2px_#1a0050,0_0_4px_#1a005099]">
        Join the waitlist
      </span>
    </RainbowButton>
  )
}
