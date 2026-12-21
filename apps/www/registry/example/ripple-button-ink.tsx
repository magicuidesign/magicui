"use client"

import { useState } from "react"
import { PenTool } from "lucide-react"

import { RippleButton } from "@/registry/magicui/ripple-button"

const inks = [
  { name: "Iris", base: "#3a1c84", wash: "#9a71ff" },
  { name: "Rose", base: "#881337", wash: "#ff6799" },
  { name: "Jade", base: "#04524c", wash: "#31d6ac" },
  { name: "Cobalt", base: "#163491", wash: "#549aff" },
]

export default function RippleButtonInk() {
  const [index, setIndex] = useState(0)
  const ink = inks[index]

  return (
    <div className="relative" style={{ color: ink.base }}>
      <span
        aria-hidden="true"
        className="absolute top-1/2 left-1/2 size-1 rounded-full bg-current shadow-[-97px_8px_0_3px,-103px_17px,-84px_-16px_0_2px,-92px_-10px,77px_18px_0_1px,85px_14px,94px_-16px_0_4px,101px_-23px,106px_-12px] motion-safe:transition-colors motion-safe:duration-700"
      />
      <RippleButton
        type="button"
        duration="1100ms"
        rippleColor={ink.wash}
        onClick={() => setIndex((value) => (value + 1) % inks.length)}
        className="h-14 w-48 rounded-[23%_36%_30%_20%/62%_39%_58%_41%] border-0 font-serif text-[22px] text-white italic shadow-md text-shadow-sm hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-500 motion-safe:transition-colors motion-safe:duration-700 [&_.animate-rippling]:blur-[5px]"
        style={{
          backgroundColor: ink.base,
          backgroundImage: [
            `radial-gradient(ellipse 19% 42% at 88% 4%, ${ink.wash}66 68%, transparent 78%)`,
            `radial-gradient(ellipse 17% 62% at 5% 90%, ${ink.wash}80 65%, transparent 77%)`,
            `radial-gradient(ellipse at 10% 15%, ${ink.wash}, transparent 45%)`,
            `radial-gradient(ellipse at 90% 94%, ${ink.wash}, transparent 50%)`,
            "radial-gradient(ellipse at center, #0003, transparent)",
          ].join(","),
        }}
      >
        <span className="flex items-center gap-2">
          <PenTool
            aria-hidden="true"
            size={20}
            strokeWidth={1.6}
            className="motion-safe:transition-transform motion-safe:duration-500"
            style={{ transform: `rotate(${index * 90}deg)` }}
          />
          Mix ink
          <span aria-live="polite" className="sr-only">
            {ink.name}
          </span>
        </span>
      </RippleButton>
    </div>
  )
}
