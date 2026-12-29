import React from "react"

import { cn } from "@/lib/utils"

export interface OrbitingCirclesProps extends React.HTMLAttributes<HTMLDivElement> {
  /** The class name for the component. */
  className?: string
  /** The children nodes of the component. */
  children?: React.ReactNode
  /** If true, the animation plays in reverse. */
  reverse?: boolean
  /** The duration of the animation in seconds. */
  duration?: number
  /** Reserved for compatibility. The animation does not use this value. */
  delay?: number
  /** The radius of the orbit in pixels. */
  radius?: number
  /** If true, a path is displayed for the orbit. */
  path?: boolean
  /** The size of the icon in pixels. */
  iconSize?: number
  /** The speed of the animation. */
  speed?: number
}

export function OrbitingCircles({
  className,
  children,
  reverse,
  duration = 20,
  radius = 160,
  path = true,
  iconSize = 30,
  speed = 1,
  style,
  ...props
}: OrbitingCirclesProps) {
  const calculatedDuration = duration / speed
  return (
    <>
      {path && (
        <svg
          aria-hidden="true"
          xmlns="http://www.w3.org/2000/svg"
          version="1.1"
          className="pointer-events-none absolute inset-0 size-full"
        >
          <circle
            className="stroke-black/10 stroke-1 dark:stroke-white/10"
            cx="50%"
            cy="50%"
            r={radius}
            fill="none"
          />
        </svg>
      )}
      {React.Children.map(children, (child, index) => {
        const angle = (360 / React.Children.count(children)) * index
        return (
          <div
            style={
              {
                "--duration": calculatedDuration,
                "--radius": radius,
                "--angle": angle,
                "--icon-size": `${iconSize}px`,
                ...style,
              } as React.CSSProperties
            }
            className={cn(
              `animate-orbit absolute flex size-(--icon-size) transform-gpu items-center justify-center rounded-full motion-reduce:[transform:rotate(calc(var(--angle)_*_1deg))_translateY(calc(var(--radius)_*_1px))_rotate(calc(var(--angle)_*_-1deg))] motion-reduce:animate-none`,
              { "[animation-direction:reverse]": reverse },
              className
            )}
            {...props}
          >
            {child}
          </div>
        )
      })}
    </>
  )
}
