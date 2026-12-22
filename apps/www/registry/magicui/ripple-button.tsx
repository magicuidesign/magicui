"use client"

import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
} from "react"

import { cn } from "@/lib/utils"

interface RippleButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** The color of the rippling waves. */
  rippleColor?: string
  /** The time span of one ripple. */
  duration?: string
}

type RippleItem = {
  x: number
  y: number
  size: number
  key: number
}

function toMilliseconds(duration: string) {
  const value = parseFloat(duration) || 0
  return /[\d.]s\s*$/.test(duration) ? value * 1000 : value
}

function ButtonRipple({
  ripple,
  duration,
  rippleColor,
  onDone,
}: {
  ripple: RippleItem
  duration: string
  rippleColor: string
  onDone: (key: number) => void
}) {
  useEffect(() => {
    const timeout = setTimeout(() => {
      onDone(ripple.key)
    }, toMilliseconds(duration))

    return () => {
      clearTimeout(timeout)
    }
  }, [duration, onDone, ripple.key])

  const tint = (percent: number) =>
    `color-mix(in srgb, ${rippleColor} ${percent}%, transparent)`

  return (
    <span
      className="animate-rippling absolute rounded-full drop-shadow-[0_0_2px_#0003] motion-reduce:animate-none"
      style={
        {
          width: `${ripple.size}px`,
          height: `${ripple.size}px`,
          top: `${ripple.y}px`,
          left: `${ripple.x}px`,
          backgroundImage: `radial-gradient(closest-side, ${tint(16)}, ${tint(34)} 62%, ${tint(50)} 80%, ${tint(95)} 92%, ${tint(60)} 96%, transparent)`,
          transform: `scale(0)`,
          "--duration": duration,
        } as React.CSSProperties
      }
    />
  )
}

export const RippleButton = React.forwardRef<
  HTMLButtonElement,
  RippleButtonProps
>(
  (
    {
      className,
      children,
      rippleColor = "#ffffff",
      duration = "600ms",
      onClick,
      ...props
    },
    ref
  ) => {
    const [buttonRipples, setButtonRipples] = useState<Array<RippleItem>>([])
    const nextKeyRef = useRef(0)

    const removeRipple = useCallback((key: number) => {
      setButtonRipples((prevRipples) =>
        prevRipples.filter((ripple) => ripple.key !== key)
      )
    }, [])

    const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
      createRipple(event)
      onClick?.(event)
    }

    const createRipple = (event: MouseEvent<HTMLButtonElement>) => {
      const button = event.currentTarget
      const rect = button.getBoundingClientRect()
      // The keyframes double this size, so the wave outruns the farthest corner
      // from any tap, and every tap on the button travels at the same speed.
      const size = Math.hypot(rect.width, rect.height) * 1.05
      const center = event.detail === 0
      const x =
        (center ? rect.width / 2 : event.clientX - rect.left) -
        button.clientLeft -
        size / 2
      const y =
        (center ? rect.height / 2 : event.clientY - rect.top) -
        button.clientTop -
        size / 2

      nextKeyRef.current += 1
      const newRipple = { x, y, size, key: nextKeyRef.current }
      setButtonRipples((prevRipples) => [...prevRipples, newRipple])
    }

    return (
      <button
        className={cn(
          "bg-background text-primary relative flex cursor-pointer items-center justify-center overflow-hidden rounded-lg border-2 px-4 py-2 text-center",
          className
        )}
        onClick={handleClick}
        ref={ref}
        {...props}
      >
        <div className="relative z-10">{children}</div>
        <span className="pointer-events-none absolute inset-0">
          {buttonRipples.map((ripple) => (
            <ButtonRipple
              key={ripple.key}
              duration={duration}
              onDone={removeRipple}
              ripple={ripple}
              rippleColor={rippleColor}
            />
          ))}
        </span>
      </button>
    )
  }
)

RippleButton.displayName = "RippleButton"
