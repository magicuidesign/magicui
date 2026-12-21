"use client"

import { useState } from "react"
import { Waves } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"

import { RippleButton } from "@/registry/magicui/ripple-button"

const droplets = [
  { x: -23, y: -32, size: 6 },
  { x: -6, y: -47, size: 9 },
  { x: 12, y: -35, size: 5 },
]

export default function RippleButtonTidal() {
  const [splash, setSplash] = useState(0)
  const reduceMotion = useReducedMotion()

  return (
    <div className="relative">
      <RippleButton
        type="button"
        rippleColor="transparent"
        duration="950ms"
        onClick={() => setSplash((count) => count + 1)}
        className="h-14 w-48 rounded-full border-0 bg-cyan-500 text-lg font-semibold tracking-tight text-white shadow-[inset_0_2px_3px_#fff9,inset_0_-3px_4px_#00579e88,0_2px_0_#036ca8,0_8px_22px_-6px_#0099deaa] text-shadow-[0_1px_4px_#005097] hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-500 motion-safe:active:translate-y-px [&_.animate-rippling]:bg-[repeating-radial-gradient(closest-side,#b7ffff33_0%,#ceffffaa_16%,#fff_18%,#007ca055_20%,transparent_23%,transparent_33%)]"
        style={{
          backgroundImage: [
            "radial-gradient(ellipse 54% 30% at 30% 4%, transparent 70%, #eaffff80 82%, transparent 89%)",
            "radial-gradient(ellipse 55% 38% at 86% 94%, transparent 62%, #bdffff80 74%, transparent 83%)",
            "radial-gradient(ellipse at 24% 0%, #fff9, transparent 26%)",
            "radial-gradient(ellipse at 63% 127%, #a4ffff 5%, #1eecff99 32%, transparent 52%)",
            "radial-gradient(ellipse at 106% 20%, #80fff7, transparent 35%)",
            "linear-gradient(165deg,#52fff4,#008acc 30%,#005db5 58%,#00ccf8)",
          ].join(","),
        }}
      >
        <span className="flex items-center gap-2">
          <motion.span
            key={splash}
            animate={
              splash > 0 && !reduceMotion
                ? { y: [0, 4, -6, 0], rotate: [0, 12, -10, 0] }
                : undefined
            }
            transition={{ duration: 0.55 }}
          >
            <Waves aria-hidden="true" />
          </motion.span>
          Make waves
        </span>
      </RippleButton>
      {splash > 0 &&
        !reduceMotion &&
        droplets.map(({ x, y, size }) => (
          <motion.span
            key={`${splash}-${x}`}
            aria-hidden="true"
            className="pointer-events-none absolute top-1/4 left-1/4 rounded-full bg-[radial-gradient(circle_at_35%_30%,white,#36e4fc_34%,#0284c7)]"
            style={{ width: size, height: size }}
            initial={{ opacity: 0, scale: 0 }}
            animate={{
              x,
              y: [0, y, 2],
              opacity: [0, 1, 0],
              scale: [0, 1, 0.5],
            }}
            transition={{ duration: 0.65 }}
          />
        ))}
    </div>
  )
}
