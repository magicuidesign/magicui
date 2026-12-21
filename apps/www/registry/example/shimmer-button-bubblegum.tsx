"use client"

import { useState } from "react"
import { Heart } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"

import { ShimmerButton } from "@/registry/magicui/shimmer-button"

const hearts = [
  { x: -36, y: -32, size: 12, rotate: -28 },
  { x: 0, y: -40, size: 17, rotate: 19 },
  { x: 25, y: -29, size: 10, rotate: -25 },
  { x: 56, y: -36, size: 13, rotate: 35 },
  { x: -17, y: -21, size: 9, rotate: 22 },
]
export default function ShimmerButtonBubblegum() {
  const [liked, setLiked] = useState(false)
  const reduceMotion = useReducedMotion()
  return (
    <div className="relative">
      <ShimmerButton
        type="button"
        shimmerColor="#fff9fc"
        shimmerDuration="2.1s"
        background="linear-gradient(#ffc5eb,#ff54aa,#ff80c4)"
        shimmerSize="2px"
        className="isolate h-[52px] w-[180px] max-w-full border-0 p-(--cut) shadow-[0_1px_0_#c90e65,0_3px_1px_#d51170,0_5px_6px_#b400552b,0_10px_22px_-6px_#ff4ca497] transition-[scale,translate] duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pink-600 motion-safe:hover:-translate-y-px motion-safe:active:scale-[.96] motion-reduce:transition-none motion-reduce:active:translate-y-0"
        aria-label="Like"
        aria-pressed={liked}
        onClick={() => setLiked((value) => !value)}
      >
        <span className="relative isolate z-10 flex size-full items-center justify-center gap-2 overflow-hidden rounded-[calc(var(--radius)-var(--cut))] bg-[radial-gradient(ellipse_at_50%_125%,#ffd4ea,transparent_35%),radial-gradient(ellipse_at_50%_28%,#ff95d4,#ff3a95_45%,#ef0066_72%,#ff88c4_91%)] text-lg font-bold tracking-tight text-white shadow-[inset_0_1px_3px_#fff8,inset_0_-3px_6px_#ffbcdfa8,inset_0_0_1px_1px_#fffc] text-shadow-[0_2px_3px_#9a0041a6]">
          <span
            aria-hidden="true"
            className="absolute inset-x-[9px] top-0.5 bottom-[47%] -z-10 rounded-[20px_20px_50%_50%/18px_18px_7px_7px] bg-[radial-gradient(ellipse_at_18%_10%,#fffe,transparent_19%),linear-gradient(#fff9,#ffcce732_95%)]"
          />
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 motion-reduce:hidden"
            initial={{ x: "-100%" }}
            animate={reduceMotion ? undefined : { x: "100%" }}
            transition={{
              duration: 1.7,
              repeat: Infinity,
              repeatDelay: 1.8,
              ease: "easeInOut",
            }}
            style={{
              background:
                "linear-gradient(110deg,transparent 28%,#ffffffa1 42%,#fff2 45%,#fff8 47%,transparent 56%)",
            }}
          />
          <motion.span
            animate={
              liked && !reduceMotion
                ? { scale: [1, 1.48, 0.86, 1.14, 1], rotate: [0, -15, 7, 0, 0] }
                : { scale: 1, rotate: 0 }
            }
            transition={{ duration: 0.55 }}
          >
            <Heart
              aria-hidden="true"
              size={22}
              fill="currentColor"
              className="drop-shadow-[0_2px_2px_#b700508c]"
            />
          </motion.span>
          {liked ? "Liked" : "Like"}
        </span>
      </ShimmerButton>
      {liked &&
        !reduceMotion &&
        hearts.map(({ x, y, size, rotate }, index) => (
          <motion.span
            key={x}
            aria-hidden="true"
            className="pointer-events-none absolute top-1/4 left-[35%]"
            initial={{ opacity: 0, scale: 0.2 }}
            animate={{
              x,
              y,
              rotate,
              opacity: [0, 1, 1, 0],
              scale: [0.2, 1, 1, 0.5],
            }}
            transition={{
              duration: 0.85,
              delay: index * 0.04,
              ease: "easeOut",
            }}
          >
            <Heart size={size} fill="#ff4599" stroke="#ff90c5" />
          </motion.span>
        ))}
    </div>
  )
}
