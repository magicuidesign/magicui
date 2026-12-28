"use client"

import React from "react"

import { cn } from "@/lib/utils"

export interface ProgressiveBlurProps {
  /** Additional classes to apply to the blur container. */
  className?: string
  /** Height of the blur effect container. */
  height?: string
  /** Position of the blur effect. */
  position?: "top" | "bottom" | "both"
  /** Array of blur values (in px) for progressive effect. */
  blurLevels?: number[]
  /** Optional content to render within the blur container. */
  children?: React.ReactNode
}

export function ProgressiveBlur({
  className,
  height = "30%",
  position = "bottom",
  blurLevels = [0.5, 1, 2, 4, 8, 16, 32, 64],
}: ProgressiveBlurProps) {
  const lastStart = blurLevels.length === 1 ? 0 : 87.5

  return (
    <div
      className={cn(
        "gradient-blur pointer-events-none absolute inset-x-0 z-10",
        className,
        position === "top"
          ? "top-0"
          : position === "bottom"
            ? "bottom-0"
            : "inset-y-0"
      )}
      style={{
        height: position === "both" ? "100%" : height,
      }}
    >
      {blurLevels.map((level, index) => {
        const start = index * 12.5
        const maskGradient =
          position === "both"
            ? "linear-gradient(rgba(0,0,0,0) 0%, rgba(0,0,0,1) 5%, rgba(0,0,0,1) 95%, rgba(0,0,0,0) 100%)"
            : index === blurLevels.length - 1
              ? `linear-gradient(to ${position}, rgba(0,0,0,0) ${lastStart}%, rgba(0,0,0,1) 100%)`
              : `linear-gradient(to ${position}, rgba(0,0,0,0) ${start}%, rgba(0,0,0,1) ${start + 12.5}%, rgba(0,0,0,1) ${start + 25}%, rgba(0,0,0,0) ${start + 37.5}%)`

        return (
          <div
            key={`blur-${index}`}
            className="absolute inset-0"
            style={{
              zIndex: index + 1,
              backdropFilter: `blur(${level}px)`,
              WebkitBackdropFilter: `blur(${level}px)`,
              maskImage: maskGradient,
              WebkitMaskImage: maskGradient,
            }}
          />
        )
      })}
    </div>
  )
}
