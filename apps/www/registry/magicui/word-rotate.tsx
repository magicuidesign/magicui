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
  /** Duration of the animation. */
  duration?: number
  /** An object containing motion animation props. */
  motionProps?: MotionProps
  /** The class name to be applied to the component. */
  className?: string
}

export function WordRotate({
  words,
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

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prevIndex) => (prevIndex + 1) % words.length)
    }, duration)

    // Clean up interval on unmount
    return () => clearInterval(interval)
  }, [words, duration])

  return (
    <div className="overflow-hidden py-2">
      <MotionConfig reducedMotion="user">
        <AnimatePresence mode="wait">
          <motion.h1
            key={words[index]}
            className={cn(className)}
            {...motionProps}
          >
            {words[index]}
          </motion.h1>
        </AnimatePresence>
      </MotionConfig>
    </div>
  )
}
