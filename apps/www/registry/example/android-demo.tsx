import {
  BatteryFull,
  Camera,
  Fingerprint,
  Flashlight,
  LockKeyhole,
  Signal,
  Sun,
  Wifi,
} from "lucide-react"

import { Android } from "@/registry/magicui/android"

export default function AndroidDemo() {
  return (
    <Android
      className="h-auto w-[260px] max-w-full drop-shadow-xl"
      src="https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?fit=crop&w=720&h=1600&q=85"
      role="img"
      aria-label="Android lock screen at 9:41 with a desert highway wallpaper"
    >
      <div
        aria-hidden="true"
        className="flex size-full flex-col items-center bg-linear-to-b from-white/25 via-transparent to-black/50 text-neutral-900"
      >
        <div className="flex h-11 w-full items-center gap-1 px-7">
          <span className="mr-auto text-sm font-medium">Magic</span>
          <Wifi className="size-4" />
          <Signal className="size-4" />
          <BatteryFull className="size-5" />
        </div>
        <LockKeyhole className="mt-5 size-5" />
        <div className="mt-10 flex items-center gap-2 text-lg font-medium">
          Tue, May 20 <Sun className="ml-1 size-5" /> 73°
        </div>
        <div className="pr-2 text-[124px] leading-none font-medium tracking-[-0.075em] tabular-nums">
          9:41
        </div>
        <Fingerprint className="mt-auto size-12 text-white" strokeWidth={1.5} />
        <div className="mt-16 flex w-full justify-between px-6 text-white">
          <Flashlight className="size-12 rounded-full bg-white/20 p-3" />
          <Camera className="size-12 rounded-full bg-white/20 p-3" />
        </div>
        <div className="mt-5 mb-3 h-1 w-28 rounded-full bg-white" />
      </div>
    </Android>
  )
}
