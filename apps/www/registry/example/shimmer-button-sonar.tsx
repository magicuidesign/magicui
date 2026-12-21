"use client"

import { useState } from "react"
import { motion, useReducedMotion } from "motion/react"

import { ShimmerButton } from "@/registry/magicui/shimmer-button"

export default function ShimmerButtonSonar() {
  const [connected, setConnected] = useState(false)
  const reduceMotion = useReducedMotion()
  return (
    <ShimmerButton
      type="button"
      shimmerColor="#bcffdb"
      shimmerDuration="2.2s"
      background="linear-gradient(150deg,#00c58c,#0c3429 35%,#0e563a 72%,#55ffc4)"
      borderRadius="14px"
      shimmerSize="1.5px"
      className="isolate h-[52px] w-[180px] max-w-full border-0 p-(--cut) shadow-[0_1px_2px_#011e1f57,0_8px_17px_-8px_#0074528a,0_0_15px_-5px_#30ffa28a] transition-[scale,translate] duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-500 motion-safe:hover:-translate-y-px motion-safe:active:scale-[.96] motion-reduce:transition-none motion-reduce:active:translate-y-0"
      aria-pressed={connected}
      aria-label="Connect"
      onClick={() => setConnected((value) => !value)}
    >
      <span className="relative isolate z-10 flex size-full items-center justify-center overflow-hidden rounded-[calc(var(--radius)-var(--cut))] bg-[linear-gradient(#0d3028,#001611_75%,#07352b)] text-[15px] font-semibold tracking-tight text-[#d6ffe7] shadow-[inset_0_0_6px_#45ff9c33] group-aria-pressed:bg-[linear-gradient(#095038,#002518_65%,#0d5337)]">
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(#67ffbd14_1px,transparent_1px),linear-gradient(90deg,#67ffbd14_1px,transparent_1px)] [mask-image:linear-gradient(to_right,black,transparent_75%,#0006)] [background-size:9px_9px]"
        />
        <span
          aria-hidden="true"
          className="absolute left-[21px] grid size-[66px] -translate-x-1/2 place-items-center rounded-full bg-[repeating-radial-gradient(circle,#55ffae38_0_1px,transparent_1px_9px),radial-gradient(#34ff983d,transparent_67%)] [mask-image:radial-gradient(black_53%,transparent_72%)]"
        >
          <span className="absolute inset-0 rounded-full bg-[conic-gradient(transparent_63%,#09f79f38_89%,#41ffa89c_99%,#ceffdf_100%)] [animation-duration:2.8s] group-aria-pressed:[animation-duration:1.35s] motion-safe:animate-spin" />
          <span className="size-[5px] rounded-full bg-[#daffed] shadow-[0_0_6px_1px_#0eff8a,12px_-14px_0_-1px_#77ffbc,13px_10px_0_-1px_#77ffbc,-12px_5px_0_-1px_#77ffbc]" />
        </span>
        <span className="relative ml-4">
          {connected ? "Connected" : "Connect"}
        </span>
        <span
          aria-hidden="true"
          className="absolute right-3 flex items-end gap-[1.5px]"
        >
          {[4, 7, 10, 13].map((height) => (
            <span
              key={height}
              className="w-0.5 rounded-full bg-[#57ffa6] shadow-[0_0_4px_#43ffb073]"
              style={{ height, opacity: connected || height < 10 ? 1 : 0.26 }}
            />
          ))}
        </span>
        {connected && !reduceMotion && (
          <motion.span
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,transparent_15%,#4dffae66_47%,#abffcd_49%,transparent_50%)]"
            initial={{ x: "-90%" }}
            animate={{ x: "100%" }}
            transition={{ duration: 0.65, ease: "easeOut" }}
          />
        )}
      </span>
    </ShimmerButton>
  )
}
