"use client"

import { useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"
import { Backlight } from "@/registry/magicui/backlight"

const SCENES = [
  { name: "Lago di Braies", photo: "1501785888041-af3ef285b470" },
  { name: "Red Rock Canyon", photo: "1500530855697-b586d89ba3ee" },
  { name: "Sunrise shore", photo: "1507525428034-b723cf961d3e" },
  { name: "Base camp", photo: "1736606355698-5efdb410fe93" },
]

const photoUrl = (photo: string, width: number, height: number) =>
  `https://images.unsplash.com/photo-${photo}?fit=crop&w=${width}&h=${height}&q=80`

export default function BacklightScenes() {
  const [scene, setScene] = useState(SCENES[0])
  const reduceMotion = useReducedMotion()

  return (
    <div className="w-full max-w-md">
      <Backlight blur={28}>
        <div className="relative aspect-[16/10] overflow-hidden rounded-2xl">
          <AnimatePresence initial={false}>
            <motion.img
              key={scene.photo}
              src={photoUrl(scene.photo, 960, 600)}
              alt={scene.name}
              className="absolute inset-0 size-full object-cover"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0.99 }}
              transition={{ duration: reduceMotion ? 0 : 0.6 }}
            />
          </AnimatePresence>
        </div>
      </Backlight>

      <div className="relative mt-5 flex items-center justify-between gap-4">
        <p
          aria-live="polite"
          className="text-foreground text-sm font-medium tracking-tight"
        >
          {scene.name}
        </p>
        <div className="flex gap-2">
          {SCENES.map((item) => (
            <button
              key={item.photo}
              type="button"
              aria-label={item.name}
              aria-pressed={item === scene}
              onClick={() => setScene(item)}
              className={cn(
                "focus-visible:outline-ring size-10 overflow-hidden rounded-[10px] transition-[opacity,transform] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-95",
                item === scene
                  ? "ring-foreground ring-offset-background ring-2 ring-offset-2"
                  : "opacity-60 hover:opacity-100"
              )}
            >
              <img
                src={photoUrl(item.photo, 96, 96)}
                alt=""
                className="size-full object-cover"
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
