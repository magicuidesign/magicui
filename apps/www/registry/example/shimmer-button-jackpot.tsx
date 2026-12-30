"use client"

import { useState } from "react"
import { motion, useReducedMotion } from "motion/react"

import { ShimmerButton } from "@/registry/magicui/shimmer-button"

const digits = [7, 3, 8, 5]
const reels = ["5816", "2397", "4529"]
export default function ShimmerButtonJackpot() {
  const [spin, setSpin] = useState(0)
  const reduceMotion = useReducedMotion()
  const result = digits[spin % digits.length]
  const previous = digits[(spin + digits.length - 1) % digits.length]
  return (
    <div className="relative">
      <ShimmerButton
        type="button"
        background="linear-gradient(130deg,#fff6ae,#cb7813 22%,#fff7af 45%,#e9991a 82%,#ffed7c)"
        shimmerColor="#ffffee"
        shimmerDuration="1.5s"
        borderRadius="13px"
        shimmerSize="2px"
        className="isolate h-[52px] w-[180px] max-w-full border-0 p-(--cut) shadow-[0_0_0_1px_#a76410,0_3px_0_#9a4b04,0_5px_3px_#6f350540,0_10px_20px_-7px_#ed9900ad] transition-[scale,translate] duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-600 motion-safe:hover:-translate-y-px motion-safe:active:scale-[.96] motion-reduce:transition-none motion-reduce:active:translate-y-0"
        onClick={() => setSpin((count) => count + 1)}
      >
        <span className="relative isolate z-10 flex size-full items-center justify-center gap-3 overflow-hidden rounded-[calc(var(--radius)-var(--cut))] bg-[linear-gradient(108deg,transparent_10%,#fffabea8_30%,transparent_41%,#ae500021_70%,#fffccb8c_91%),linear-gradient(#ffeb8a,#f9c043_48%,#e49615_49%,#ffd958)] text-lg font-extrabold tracking-tight text-[#512401] shadow-[inset_0_0_0_1px_#a95708,inset_0_0_0_2px_#fffbbe,inset_0_-5px_9px_#e89213] text-shadow-[0_1px_#fff5ab]">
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
                "linear-gradient(115deg,transparent 32%,#fffbd8 49%,transparent 52%,#fff8d8 55%,transparent 62%)",
              opacity: 0.72,
            }}
          />
          Spin
          <span
            key={spin}
            aria-hidden="true"
            className="relative flex gap-px overflow-hidden rounded-md border-2 border-[#5d2a02] bg-[#441706] shadow-[0_1px_#ffffbc,0_-1px_#a56003] after:absolute after:inset-0 after:bg-[linear-gradient(#57371180,transparent_32%,transparent_69%,#57371170)]"
          >
            {reels.map((reel, index) => (
              <span
                key={reel}
                className="h-[26px] w-[19px] overflow-hidden bg-[#fffbe7]"
              >
                <motion.span
                  className="block text-center font-[Arial] text-[21px] leading-[26px] font-black whitespace-pre text-[#cc2711] italic text-shadow-[0_1px_#7d1003]"
                  initial={spin && !reduceMotion ? { y: 0 } : false}
                  animate={{ y: -130 }}
                  transition={{
                    duration: 0.76 + 0.18 * index,
                    ease: [0.33, 0.02, 0.1, 1.1],
                  }}
                >
                  {[previous, ...Array.from(reel), result].join("\n")}
                </motion.span>
              </span>
            ))}
          </span>
        </span>
      </ShimmerButton>
      <span className="sr-only" role="status">
        {spin > 0 && `Result: ${String(result).repeat(3)}`}
      </span>
      {spin > 0 && !reduceMotion && (
        <span
          key={spin}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
        >
          {[-76, -54, -30, -8, 12, 38, 51, 82].map((x, index) => (
            <motion.span
              key={x}
              className="absolute top-[44%] left-1/2 h-2 w-[5px] rounded-[1px] bg-amber-400 even:bg-orange-600"
              initial={{ opacity: 0 }}
              animate={{
                x,
                y: -33 - (index % 3) * 9,
                rotate: x * 4,
                opacity: [0, 1, 1, 0],
                scale: [0.2, 1, 1, 0.5],
              }}
              transition={{
                duration: 0.75,
                delay: 1 + (index % 2) * 0.09,
                ease: "easeOut",
              }}
            />
          ))}
        </span>
      )}
    </div>
  )
}
