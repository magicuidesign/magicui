"use client"

import { useId, useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"
import { BorderBeam } from "@/registry/magicui/border-beam"

const layouts = [
  { name: "Grid", preview: "grid-cols-3 grid-rows-2" },
  {
    name: "Board",
    preview:
      "grid-flow-col grid-cols-3 grid-rows-3 [&>:is(:first-child,:nth-child(4),:nth-child(5))]:row-span-2",
  },
  {
    name: "List",
    preview: "grid-cols-[15%_1fr] grid-rows-3 [&>:last-child]:w-2/3",
  },
]

const LAP_SECONDS = 1.8

export default function BorderBeamLayoutPicker() {
  const group = useId()
  // Each change gets a new lap number, so a quick second change fades the old beam.
  const [{ selected, lap }, setSelection] = useState({ selected: 0, lap: 0 })
  const reduceMotion = useReducedMotion()

  return (
    <fieldset className="w-full max-w-md min-w-0">
      <legend className="mb-3 text-sm font-medium">Project layout</legend>
      <div className="relative grid grid-cols-3 gap-2">
        {layouts.map((layout, position) => (
          <label
            key={layout.name}
            className="group bg-background hover:bg-muted/50 has-focus-visible:outline-ring cursor-pointer rounded-xl border p-2 shadow-sm transition-colors duration-200 has-focus-visible:outline-2 has-focus-visible:outline-offset-3 motion-reduce:transition-none sm:p-3"
          >
            <span
              aria-hidden="true"
              className={cn(
                "text-foreground/15 pointer-events-none grid aspect-3/2 gap-1 transition-[color,scale] duration-300 ease-out *:rounded-xs *:bg-current group-has-checked:text-violet-500/50 motion-safe:group-active:scale-97 motion-reduce:transition-none sm:gap-1.5 sm:*:rounded-sm",
                layout.preview
              )}
            >
              <span />
              <span />
              <span />
              <span />
              <span />
              <span />
            </span>
            <span className="mt-3 flex items-center justify-between gap-1 text-xs font-medium sm:text-sm">
              {layout.name}
              <input
                type="radio"
                name={group}
                value={layout.name}
                checked={selected === position}
                onChange={() =>
                  setSelection({ selected: position, lap: lap + 1 })
                }
                className="border-muted-foreground/70 grid size-3.5 cursor-pointer appearance-none place-content-center rounded-full border transition-colors duration-300 before:size-1.5 before:scale-50 before:rounded-full before:bg-white before:opacity-0 before:transition-[opacity,scale] before:duration-300 checked:border-violet-600 checked:bg-violet-600 checked:before:scale-100 checked:before:opacity-100 focus-visible:outline-none motion-reduce:transition-none motion-reduce:before:transition-none sm:size-4 forced-colors:appearance-auto"
              />
            </span>
          </label>
        ))}
        <span
          aria-hidden="true"
          data-slot="selection"
          className="pointer-events-none absolute inset-0 col-start-1 col-end-2 rounded-xl border border-violet-400 bg-violet-500/5 transition-transform duration-450 ease-[cubic-bezier(0.32,0.72,0,1)] [--beam:var(--color-violet-600)] motion-reduce:transition-none dark:border-violet-500 dark:[--beam:var(--color-violet-200)]"
          style={{
            // One step is a card plus the gap-2 between cards.
            transform: `translateX(calc(${selected} * (100% + 0.5rem)))`,
          }}
        >
          <AnimatePresence>
            {lap > 0 && !reduceMotion && (
              <motion.span
                key={lap}
                className="absolute -inset-px rounded-[inherit]"
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 1, 1, 0] }}
                exit={{ opacity: 0, transition: { duration: 0.2 } }}
                transition={{ duration: LAP_SECONDS, times: [0, 0.2, 0.7, 1] }}
              >
                <BorderBeam
                  size={56}
                  borderWidth={2}
                  colorFrom="transparent"
                  colorTo="var(--beam)"
                  duration={LAP_SECONDS}
                  transition={{ repeat: 0, ease: [0.45, 0, 0.3, 1] }}
                  // Follow the corners of the card, not the size of the beam.
                  style={{ offsetPath: "rect(0 auto auto 0 round 14px)" }}
                />
              </motion.span>
            )}
          </AnimatePresence>
        </span>
      </div>
    </fieldset>
  )
}
