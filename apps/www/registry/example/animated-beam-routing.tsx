"use client"

import { useId, useRef, useState } from "react"
import { Bell, Mail, MessageSquare, Smartphone } from "lucide-react"

import { AnimatedBeam } from "@/registry/magicui/animated-beam"
import { GridPattern } from "@/registry/magicui/grid-pattern"

const channels = [
  { name: "Email", icon: Mail },
  { name: "SMS", icon: MessageSquare },
  { name: "Push", icon: Smartphone },
]
const [defaultChannel] = channels

export default function AnimatedBeamRouting() {
  const group = useId()
  const [selected, setSelected] = useState(defaultChannel)
  const containerRef = useRef<HTMLDivElement>(null)
  const sourceRef = useRef<HTMLDivElement>(null)
  const targetRef = useRef<HTMLSpanElement>(null)

  return (
    <div
      ref={containerRef}
      className="relative flex w-full max-w-md items-center justify-between px-1 py-12 sm:px-6"
    >
      <GridPattern
        width={24}
        height={24}
        className="mask-[radial-gradient(ellipse,black,transparent_75%)]"
      />
      <div
        ref={sourceRef}
        className="relative z-10 grid size-10 shrink-0 place-items-center rounded-2xl border border-violet-500 bg-linear-to-b from-violet-500 to-violet-700 text-white shadow-lg ring-8 shadow-violet-500/25 ring-violet-500/10 sm:size-12"
      >
        <Bell aria-hidden="true" className="size-6" />
        <span className="text-foreground absolute top-full mt-3 text-sm font-medium">
          Alerts
        </span>
      </div>
      <fieldset className="relative z-10 grid gap-5">
        <legend className="sr-only">Alert destination</legend>
        {channels.map((channel) => {
          const Icon = channel.icon
          const active = selected === channel

          return (
            <label
              key={channel.name}
              className="bg-background hover:bg-muted flex cursor-pointer items-center gap-2 rounded-xl border p-3 text-sm font-medium shadow-sm has-checked:border-violet-500 has-checked:ring-2 has-checked:ring-violet-500/20"
            >
              <span ref={active ? targetRef : null}>
                <Icon aria-hidden="true" className="size-4" />
              </span>
              {channel.name}
              <input
                type="radio"
                name={group}
                value={channel.name}
                checked={active}
                onChange={() => setSelected(channel)}
                className="ml-auto size-4 cursor-pointer accent-violet-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500"
              />
            </label>
          )
        })}
      </fieldset>
      <AnimatedBeam
        key={selected.name}
        containerRef={containerRef}
        fromRef={sourceRef}
        toRef={targetRef}
        pathColor="#8b5cf6"
        pathOpacity={0.7}
        gradientStartColor="#c4b5fd"
        gradientStopColor="#7c3aed"
        duration={2}
        repeat={1}
      />
    </div>
  )
}
