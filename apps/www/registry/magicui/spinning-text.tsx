"use client"

import React, { type ComponentPropsWithoutRef } from "react"
import {
  motion,
  MotionConfig,
  type Transition,
  type Variants,
} from "motion/react"

import { cn } from "@/lib/utils"

interface SpinningTextProps extends ComponentPropsWithoutRef<"div"> {
  /** Text to arrange in a circle. An array of strings is joined without a separator. */
  children: string | string[]
  /** The duration of the full circular rotation animation. */
  duration?: number
  /** Determines if the animation should rotate in reverse. */
  reverse?: boolean
  /** The radius of the circular path for the text animation. */
  radius?: number
  /** Custom transition effects for the animation. */
  transition?: Transition
  /** Variants for container and item animations. */
  variants?: {
    container?: Variants
    item?: Variants
  }
}

const BASE_TRANSITION: Transition = {
  repeat: Infinity,
  ease: "linear",
}

const BASE_ITEM_VARIANTS: Variants = {
  hidden: {
    opacity: 1,
  },
  visible: {
    opacity: 1,
  },
}

export function SpinningText({
  children,
  duration = 10,
  reverse = false,
  radius = 5,
  transition,
  variants,
  className,
  style,
}: SpinningTextProps) {
  if (typeof children !== "string" && !Array.isArray(children)) {
    throw new Error("children must be a string or an array of strings")
  }

  if (Array.isArray(children)) {
    // Validate all elements are strings
    if (!children.every((child) => typeof child === "string")) {
      throw new Error("all elements in children array must be strings")
    }
    children = children.join("")
  }

  const letters = Array.from(children)
  letters.push(" ")

  const finalTransition: Transition = {
    ...BASE_TRANSITION,
    ...transition,
    duration: (transition as { duration?: number })?.duration ?? duration,
  }

  const containerVariants: Variants = {
    visible: { rotate: reverse ? -360 : 360 },
    ...variants?.container,
  }

  const itemVariants: Variants = {
    ...BASE_ITEM_VARIANTS,
    ...variants?.item,
  }

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        className={cn("relative", className)}
        style={{
          ...style,
        }}
        initial="hidden"
        animate="visible"
        variants={containerVariants}
        transition={finalTransition}
      >
        {letters.map((letter, index) => (
          <motion.span
            aria-hidden="true"
            key={`${index}-${letter}`}
            variants={itemVariants}
            className="absolute top-1/2 left-1/2 inline-block"
            style={
              {
                "--index": index,
                "--total": letters.length,
                "--radius": radius,
                transform: `
                    translate(-50%, -50%)
                    rotate(calc(360deg / var(--total) * var(--index)))
                    translateY(calc(var(--radius, 5) * -1ch))
                  `,
                transformOrigin: "center",
              } as React.CSSProperties
            }
          >
            {letter}
          </motion.span>
        ))}
        <span className="sr-only">{children}</span>
      </motion.div>
    </MotionConfig>
  )
}
