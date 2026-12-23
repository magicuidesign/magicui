import {
  BatteryFull,
  Camera,
  Flashlight,
  LockKeyhole,
  Mountain,
  Signal,
  Wifi,
} from "lucide-react"

import { Iphone } from "@/registry/magicui/iphone"

export default function IphoneDemo() {
  return (
    <Iphone
      className="max-w-[260px] drop-shadow-xl"
      src="https://images.unsplash.com/photo-1519681393784-d120267933ba?fit=crop&w=804&h=1748&q=85"
      role="img"
      aria-label="iPhone lock screen at 9:41 with a starry mountain wallpaper"
    >
      <div
        aria-hidden="true"
        className="flex size-full flex-col items-center text-white"
      >
        <div className="flex h-[66px] w-full items-center gap-1.5 pt-3 pr-8 pl-10">
          <span className="mr-auto text-[17px] font-semibold">Magic</span>
          <Signal className="size-[18px]" strokeWidth={2.5} />
          <Wifi className="size-[18px]" strokeWidth={2.5} />
          <BatteryFull className="size-6" />
        </div>
        <LockKeyhole className="mt-3 size-5" strokeWidth={2.5} />
        <div className="mt-4 text-[22px] font-semibold">Tuesday, May 20</div>
        <div className="text-[104px] leading-none font-semibold tracking-[-0.05em] tabular-nums">
          9:41
        </div>
        <div className="mt-auto flex w-[366px] items-center gap-3 rounded-3xl bg-white/20 p-3.5 ring-1 ring-white/20 backdrop-blur-xl ring-inset">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-linear-to-b from-indigo-400 to-indigo-600">
            <Mountain className="size-6" />
          </div>
          <div className="min-w-0 flex-1 text-[15px] leading-5">
            <div className="flex justify-between">
              <span className="font-semibold">Trails</span>
              <span className="text-[13px] text-white/70">now</span>
            </div>
            Clear skies at the summit tonight
          </div>
        </div>
        <div className="mt-8 flex w-full justify-between px-12">
          <Flashlight className="size-[50px] rounded-full bg-white/20 p-3.5" />
          <Camera className="size-[50px] rounded-full bg-white/20 p-3.5" />
        </div>
        <div className="mt-6 mb-2 h-[5px] w-[140px] rounded-full bg-white" />
      </div>
    </Iphone>
  )
}
