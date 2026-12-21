"use client"

import { useState, type MouseEvent } from "react"
import { Sparkles } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"

import { ShimmerButton } from "@/registry/magicui/shimmer-button"

const hues = [0, -66, 62, -30]

function Sky({ hue }: { hue: number }) {
  const reduceMotion = useReducedMotion()
  return (
    <motion.span
      className="absolute inset-0 overflow-hidden rounded-full bg-[radial-gradient(ellipse_at_50%_115%,#8034cd,#301966_42%,#140d33_76%)] shadow-[inset_0_1px_5px_#c69fff85]"
      initial={false}
      animate={{ filter: `hue-rotate(${hue}deg)` }}
      transition={{ duration: reduceMotion ? 0 : 0.48 }}
    >
      <motion.span
        className="absolute -inset-x-[30%] -top-[30%] -bottom-[10%] blur-[2px]"
        style={{
          background:
            "radial-gradient(ellipse 35% 22% at 33% 85%,#8cfafa,#4789ffb3 42%,transparent 84%), radial-gradient(ellipse 37% 41% at 69% 115%,#fff 24%,#fb8dff 41%,#ab41ff80 66%,transparent 91%), radial-gradient(ellipse 20% 60% at 83% 33%,#fd8bff73,transparent 85%)",
        }}
        animate={
          reduceMotion ? undefined : { x: ["-12%", "11%"], rotate: [7, -6] }
        }
        transition={{
          duration: 4.8,
          repeat: Infinity,
          repeatType: "reverse",
          ease: "easeInOut",
        }}
      />
    </motion.span>
  )
}

export default function ShimmerButtonAurora() {
  const reduceMotion = useReducedMotion()
  const [{ index, origin }, setSky] = useState({
    index: 0,
    origin: { x: "50%", y: "50%" },
  })

  function generate(event: MouseEvent<HTMLButtonElement>) {
    const { left, top, width, height } =
      event.currentTarget.getBoundingClientRect()
    const point =
      event.detail === 0
        ? { x: "50%", y: "50%" }
        : {
            x: `${(100 * (event.clientX - left)) / width}%`,
            y: `${(100 * (event.clientY - top)) / height}%`,
          }
    setSky((previous) => ({ index: previous.index + 1, origin: point }))
  }
  return (
    <ShimmerButton
      type="button"
      shimmerColor="#dcffff"
      background="linear-gradient(105deg,#90deff,#7255ed 35%,#ffbfe5 75%,#7947ef)"
      shimmerDuration="2.4s"
      shimmerSize="2px"
      className="isolate h-[52px] w-[180px] max-w-full border-0 p-(--cut) shadow-[0_2px_3px_#0a09303b,0_9px_25px_-9px_#8755ffd9,0_-5px_20px_-10px_#73cfff] transition-[scale,translate] duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-500 motion-safe:hover:-translate-y-px motion-safe:active:scale-[.96] motion-reduce:transition-none motion-reduce:active:translate-y-0"
      onClick={generate}
    >
      <span className="relative isolate z-10 flex size-full items-center justify-center gap-2 overflow-hidden rounded-[calc(var(--radius)-var(--cut))] font-semibold tracking-tight text-white text-shadow-[0_1px_4px_#000a]">
        <span aria-hidden="true" className="absolute inset-0 -z-10">
          <Sky hue={hues[index % hues.length]} />
          {index > 0 && !reduceMotion && (
            <motion.span
              key={index}
              className="absolute size-[360px] -translate-1/2 rounded-full bg-[radial-gradient(closest-side,transparent_70%,#93eaff55_92%,#ffffff99_99%,transparent)]"
              style={{ left: origin.x, top: origin.y }}
              initial={{ scale: 0.02, opacity: 0.9 }}
              animate={{ scale: 1, opacity: 0 }}
              transition={{ duration: 0.65, ease: "easeOut" }}
            />
          )}
        </span>
        <span
          aria-hidden="true"
          className="absolute top-0 left-1/2 size-[1.5px] rounded-full shadow-[-68px_18px_1px_#fff,-54px_9px_#b7edff,-26px_40px_1px_#fff,-13px_6px_#fffb,5px_35px_#e7bcff,20px_11px_#fff9,43px_39px_1px_#fff,54px_16px_1px_#fff,64px_30px_#b1ffff,30px_5px_1px_white] motion-safe:animate-pulse"
        />
        <motion.span
          key={index}
          initial={
            reduceMotion || !index ? false : { scale: 0.72, rotate: -32 }
          }
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 400, damping: 12 }}
        >
          <Sparkles
            aria-hidden="true"
            size={19}
            strokeWidth={1.8}
            fill="#d1efff"
          />
        </motion.span>
        Generate
      </span>
    </ShimmerButton>
  )
}
