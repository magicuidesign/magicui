"use client"

import { useState, type MouseEvent } from "react"
import { Check } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { RainbowButton } from "@/registry/magicui/rainbow-button"

const grain = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="120" height="120" filter="url(#n)"/></svg>`
)}")`

const blobs = [
  {
    color: "#ff5208",
    left: "-16%",
    size: 140,
    x: [-10, 24],
    y: [4, 34],
    duration: 5,
  },
  {
    color: "#d90d68",
    left: "10%",
    size: 150,
    x: [-14, 32],
    y: [-26, 12],
    duration: 6.5,
  },
  {
    color: "#0a55ff",
    left: "56%",
    size: 130,
    x: [14, -20],
    y: [-20, 18],
    duration: 6,
  },
  {
    color: "#00b4e0",
    left: "78%",
    size: 90,
    x: [8, -10],
    y: [30, 10],
    duration: 5.5,
  },
]

function Mesh() {
  const reduceMotion = useReducedMotion()
  return blobs.map(({ color, left, size, x, y, duration }) => (
    <motion.span
      key={color}
      className="absolute -top-11 rounded-full"
      style={{
        left,
        width: size,
        height: size,
        background: `radial-gradient(closest-side,${color} 25%,transparent)`,
      }}
      animate={reduceMotion ? undefined : { x, y }}
      transition={{
        duration,
        repeat: Infinity,
        repeatType: "mirror",
        ease: "easeInOut",
      }}
    />
  ))
}

export default function RainbowButtonMesh() {
  const [subscribed, setSubscribed] = useState(false)
  const [origin, setOrigin] = useState("50% 50%")
  const reduceMotion = useReducedMotion()

  function toggle(event: MouseEvent<HTMLButtonElement>) {
    const box = event.currentTarget.getBoundingClientRect()
    setOrigin(
      event.detail === 0
        ? "50% 50%"
        : `${event.clientX - box.left}px ${event.clientY - box.top}px`
    )
    setSubscribed((value) => !value)
  }

  return (
    <RainbowButton
      type="button"
      variant="outline"
      aria-label="Subscribe"
      aria-pressed={subscribed}
      onClick={toggle}
      className="isolate h-[52px] w-[176px] max-w-full rounded-full border-0 bg-none p-0 shadow-[0_1px_2px_#3b076499] transition-[scale] duration-150 before:bottom-[-14%] before:-z-20 before:h-3/5 before:w-[88%] before:animate-none before:bg-[linear-gradient(90deg,#ff5208,#e3106f,#7a2bff,#0a55ff,#00b4e0)] before:bg-[length:100%] before:opacity-65 before:transition-opacity before:duration-300 hover:before:opacity-100 focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-fuchsia-500 focus-visible:outline-solid motion-safe:active:scale-[.97] motion-reduce:transition-none dark:bg-none"
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 -z-10 overflow-hidden rounded-[inherit] bg-[#6d1fe0]"
      >
        <Mesh />
        <span
          className="absolute inset-0 bg-[#6d1fe0] transition-[clip-path] duration-600 ease-[cubic-bezier(.23,1,.32,1)] motion-reduce:transition-none"
          style={{
            clipPath: `circle(${subscribed ? "190px" : "0px"} at ${origin})`,
          }}
        >
          <span className="absolute inset-0 -scale-x-100">
            <Mesh />
          </span>
        </span>
        <span
          className="absolute inset-0 opacity-50 mix-blend-soft-light"
          style={{ backgroundImage: grain }}
        />
        <span className="absolute inset-0 rounded-[inherit] bg-[radial-gradient(ellipse_46%_40%_at_50%_54%,#40005c66,transparent),radial-gradient(ellipse_64%_42%_at_50%_0%,#ffffff80,transparent)] shadow-[inset_0_1px_1px_#ffffffd9,inset_0_0_0_1px_#ffffff38,inset_0_-4px_8px_#1e004d59]" />
      </span>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={subscribed ? "on" : "off"}
          className="flex items-center gap-2 text-[15px] font-semibold tracking-[-0.01em] text-white text-shadow-[0_1px_2px_#2a0066b3]"
          initial={
            reduceMotion ? false : { opacity: 0, y: 10, filter: "blur(4px)" }
          }
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: reduceMotion ? 0 : -10, filter: "blur(4px)" }}
          transition={{ duration: reduceMotion ? 0 : 0.2 }}
        >
          {subscribed && <Check aria-hidden="true" strokeWidth={3} />}
          {subscribed ? "Subscribed" : "Subscribe"}
        </motion.span>
      </AnimatePresence>
    </RainbowButton>
  )
}
