import { ArrowRight, Sparkle } from "lucide-react"

import { ShimmerButton } from "@/registry/magicui/shimmer-button"

export default function ShimmerButtonGlossy() {
  return (
    <div className="relative isolate [--orbit:1.8s]">
      <div
        aria-hidden="true"
        className="@container-[size] pointer-events-none absolute inset-0 -z-10 blur-[9px] [--speed:var(--orbit)] motion-reduce:hidden"
      >
        <div className="animate-shimmer-slide absolute inset-0 aspect-square h-full">
          <div className="animate-spin-around size-full bg-[radial-gradient(ellipse_at_0%_30%,#a78bfa_15%,transparent_72%)]" />
        </div>
      </div>
      <ShimmerButton
        type="button"
        borderRadius="13px"
        shimmerDuration="var(--orbit)"
        shimmerSize="1.5px"
        background="linear-gradient(#c3a5ff, #8558ec 45%, #4514a2)"
        className="h-[51px] w-48 max-w-full border-0 p-[1.5px] shadow-[0_2px_3px_#2e106530,0_9px_22px_-7px_#7c3aed99] transition duration-150 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-500 motion-safe:active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:translate-y-0"
      >
        <span className="relative z-10 flex size-full items-center justify-center gap-2 rounded-[11.5px] bg-[linear-gradient(#ffffff4d,#ffffff18_45%,transparent_52%),linear-gradient(#915bf8,#692ae3_54%,#4c18b4)] text-[15px] leading-none font-semibold tracking-[-0.01em] text-white shadow-[inset_0_1px_1px_#ffffffa8,inset_0_-2px_4px_#2e106566] text-shadow-[0_1px_2px_#2e106580]">
          <span className="grid size-[30px] place-items-center rounded-full shadow-[inset_0_0_0_1px_#ffffffa6,0_1px_3px_#2e106570]">
            <span className="grid size-6 place-items-center rounded-full bg-linear-to-b from-white to-violet-100 shadow-[inset_0_0_0_2px_#fff,inset_0_0_0_3px_#c4b5fd] ring-1 ring-white/60">
              <Sparkle
                aria-hidden="true"
                className="size-3.5 fill-violet-600 text-violet-600 motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:rotate-90"
              />
            </span>
          </span>
          Launch app
          <ArrowRight
            aria-hidden="true"
            strokeWidth={2.5}
            className="size-3.5 opacity-90 drop-shadow-sm motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5"
          />
        </span>
      </ShimmerButton>
    </div>
  )
}
