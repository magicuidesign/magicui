"use client"

import { useState } from "react"
import { ArrowUpIcon, PaperclipIcon } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"

import { Backlight } from "@/registry/magicui/backlight"

export default function BacklightPrompt() {
  const [prompt, setPrompt] = useState("")
  const reduceMotion = useReducedMotion()

  return (
    <form
      className="group relative w-full max-w-md"
      onSubmit={(event) => {
        event.preventDefault()
        setPrompt("")
      }}
    >
      <Backlight
        blur={22}
        saturation={1.6}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-60 transition-opacity duration-500 group-focus-within:opacity-100 group-hover:opacity-100 [&>div]:h-full"
      >
        <div className="relative h-full overflow-hidden rounded-[26px]">
          <motion.div
            className="absolute top-1/2 left-1/2 aspect-square w-[130%] bg-[conic-gradient(from_0deg,#ff5e8a,#ff9d5c,#ffd166,#5ad1ff,#5b7cff,#a66bff,#ff5e8a)]"
            style={{ x: "-50%", y: "-50%" }}
            animate={reduceMotion ? undefined : { rotate: 360 }}
            transition={{ duration: 9, ease: "linear", repeat: Infinity }}
          />
        </div>
      </Backlight>

      <div className="relative p-[1.5px]">
        <div className="bg-background flex flex-col gap-2 rounded-[24.5px] p-3">
          <label htmlFor="backlight-prompt" className="sr-only">
            Prompt
          </label>
          <textarea
            id="backlight-prompt"
            rows={2}
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            placeholder="Describe what you want to build"
            className="text-foreground placeholder:text-muted-foreground w-full resize-none bg-transparent px-2 pt-1.5 text-base outline-none"
          />
          <div className="flex items-center justify-between">
            <button
              type="button"
              aria-label="Attach a file"
              className="text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-ring flex size-9 items-center justify-center rounded-full transition-colors focus-visible:outline-2"
            >
              <PaperclipIcon className="size-4" />
            </button>
            <button
              type="submit"
              aria-label="Send"
              disabled={!prompt.trim()}
              className="bg-foreground text-background focus-visible:outline-ring flex size-9 items-center justify-center rounded-full transition-[opacity,transform] focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-95 disabled:opacity-30"
            >
              <ArrowUpIcon className="size-4" />
            </button>
          </div>
        </div>
      </div>
    </form>
  )
}
