"use client"

import { useId, useState } from "react"
import { useReducedMotion } from "motion/react"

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

export default function BorderBeamLayoutPicker() {
  const group = useId()
  const [selected, setSelected] = useState<(typeof layouts)[number]>()
  const reducedMotion = useReducedMotion()

  return (
    <fieldset className="w-full max-w-md min-w-0">
      <legend className="mb-3 text-sm font-medium">Project layout</legend>
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {layouts.map((layout) => (
          <label
            key={layout.name}
            className="group bg-background hover:bg-muted/50 has-focus-visible:outline-ring relative cursor-pointer overflow-hidden rounded-xl border p-2 shadow-sm has-checked:border-violet-500 has-checked:bg-violet-500/5 has-focus-visible:outline-2 has-focus-visible:outline-offset-3 sm:p-3"
          >
            <span
              aria-hidden="true"
              className={cn(
                "text-foreground/15 pointer-events-none grid aspect-3/2 gap-1 *:rounded-xs *:bg-current group-has-checked:text-violet-500/50 sm:gap-1.5 sm:*:rounded-sm",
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
                checked={(selected ?? layouts[0]) === layout}
                onChange={() => setSelected(layout)}
                className="size-3.5 cursor-pointer accent-violet-600 focus-visible:outline-none sm:size-4"
              />
            </span>
            {selected === layout && !reducedMotion && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[inherit]"
              >
                <BorderBeam
                  size={80}
                  borderWidth={2}
                  colorFrom="#a78bfa"
                  colorTo="#7c3aed"
                  duration={1.2}
                  transition={{ repeat: 0 }}
                />
              </span>
            )}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
