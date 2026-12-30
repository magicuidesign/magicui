"use client"

import { useEffect, useState } from "react"
import {
  AnimatePresence,
  motion,
  MotionConfig,
  type MotionProps,
} from "motion/react"

import { cn } from "@/lib/utils"

interface WordRotateProps {
  /** An array of words to rotate through. */
  words: string[]
  /** The heading or paragraph element for each word. */
  as?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "p"
  /** Duration of the animation. */
  duration?: number
  /** An object containing motion animation props. */
  motionProps?: MotionProps
  /** The class name to be applied to the component. */
  className?: string
}

export function WordRotate({
  words,
  as = "h1",
  duration = 2500,
  motionProps = {
    initial: { opacity: 0, y: -50 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: 50 },
    transition: { duration: 0.25, ease: "easeOut" },
  },
  className,
}: WordRotateProps) {
  const [index, setIndex] = useState(0)
  const [isDocumentVisible, setIsDocumentVisible] = useState(true)

  useEffect(() => {
    const handleVisibilityChange = () => {
      setIsDocumentVisible(!document.hidden)
    }

    handleVisibilityChange()
    document.addEventListener("visibilitychange", handleVisibilityChange)

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange)
    }
  }, [])

  useEffect(() => {
    if (
      !isDocumentVisible ||
      words.length <= 1 ||
      !Number.isFinite(duration) ||
      duration <= 0
    ) {
      return
    }

    const interval = setInterval(() => {
      setIndex((prevIndex) => (prevIndex + 1) % words.length)
    }, duration)

    // Clean up interval on unmount
    return () => clearInterval(interval)
  }, [words.length, duration, isDocumentVisible])

  if (words.length === 0) {
    return null
  }

  const currentIndex = index % words.length
  const MotionWord = motion[as]

  return (
    <div className="overflow-hidden py-2">
      <MotionConfig reducedMotion="user">
        <AnimatePresence mode="wait">
          <MotionWord
            key={words[currentIndex]}
            className={cn(className)}
            {...motionProps}
          >
            {words[currentIndex]}
          </MotionWord>
        </AnimatePresence>
      </MotionConfig>
    </div>
  )
}
