"use client"

import { useState } from "react"
import {
  CameraIcon,
  CloudSunIcon,
  MessageCircleIcon,
  MusicIcon,
  SparklesIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { Backlight } from "@/registry/magicui/backlight"

const APPS = [
  {
    name: "Messages",
    icon: MessageCircleIcon,
    fill: "bg-linear-to-b from-[#7dff8a] to-[#0fc13f]",
  },
  {
    name: "Weather",
    icon: CloudSunIcon,
    fill: "bg-linear-to-b from-[#1f7bff] to-[#6fd0ff]",
  },
  {
    name: "Assistant",
    icon: SparklesIcon,
    fill: "bg-linear-to-br from-[#5b7cff] via-[#b45cff] to-[#ff7a8a]",
  },
  {
    name: "Music",
    icon: MusicIcon,
    fill: "bg-linear-to-b from-[#ff6a7d] to-[#ff1f4b]",
  },
  {
    name: "Camera",
    icon: CameraIcon,
    fill: "bg-linear-to-b from-[#ffd84a] to-[#ff9500]",
  },
]

export default function BacklightDock() {
  const [active, setActive] = useState("Assistant")

  return (
    <div className="border-foreground/10 bg-foreground/[0.04] flex gap-3 rounded-[28px] border p-3 sm:gap-4 sm:p-4">
      {APPS.map(({ name, icon: Icon, fill }) => (
        <button
          key={name}
          type="button"
          aria-label={name}
          aria-pressed={active === name}
          onClick={() => setActive(name)}
          className="group focus-visible:outline-ring relative size-12 rounded-[14px] transition-transform duration-200 ease-out focus-visible:outline-2 focus-visible:outline-offset-4 active:scale-95 motion-safe:hover:-translate-y-2 sm:size-16 sm:rounded-[18px]"
        >
          <Backlight
            blur={16}
            saturation={1.6}
            aria-hidden="true"
            className={cn(
              "absolute inset-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100",
              active === name ? "opacity-100" : "opacity-0"
            )}
          >
            <span
              className={cn(
                "block size-12 rounded-[14px] sm:size-16 sm:rounded-[18px]",
                fill
              )}
            />
          </Backlight>
          <span
            className={cn(
              "absolute inset-0 flex items-center justify-center rounded-[inherit] text-white shadow-[inset_0_1px_0_#ffffff59]",
              fill
            )}
          >
            <Icon className="size-6 sm:size-8" strokeWidth={2} />
          </span>
        </button>
      ))}
    </div>
  )
}
