"use client"

import React, { useCallback, useEffect, useRef } from "react"
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  type HTMLMotionProps,
  type MotionStyle,
} from "motion/react"

import { cn } from "@/lib/utils"

interface MagicCardBaseProps extends Omit<HTMLMotionProps<"div">, "children"> {
  /** The content to be rendered inside the card. */
  children?: React.ReactNode
  /** Additional CSS classes to apply to the card. */
  className?: string
  /** Size of the gradient effect. */
  gradientSize?: number
  /** Start color of the gradient border. */
  gradientFrom?: string
  /** End color of the gradient border. */
  gradientTo?: string
}

interface MagicCardGradientProps extends MagicCardBaseProps {
  /** Display mode: gradient or orb effect. */
  mode?: "gradient"

  /** Color of the gradient effect (gradient mode only). */
  gradientColor?: string
  /** Opacity of the gradient effect (gradient mode only). */
  gradientOpacity?: number

  glowFrom?: never
  glowTo?: never
  glowAngle?: never
  glowSize?: never
  glowBlur?: never
  glowOpacity?: never
}

interface MagicCardOrbProps extends MagicCardBaseProps {
  mode: "orb"

  /**
   * Start color of the orb glow effect (orb mode only).
   * @default "#ee4f27"
   */
  glowFrom?: string
  /**
   * End color of the orb glow effect (orb mode only).
   * @default "#6b21ef"
   */
  glowTo?: string
  /**
   * Angle of the orb glow gradient (orb mode only).
   * @default 90
   */
  glowAngle?: number
  /**
   * Size of the orb glow effect (orb mode only).
   * @default 420
   */
  glowSize?: number
  /**
   * Blur amount of the orb glow effect (orb mode only).
   * @default 60
   */
  glowBlur?: number
  /**
   * Opacity of the orb glow effect (orb mode only).
   * @default 0.9
   */
  glowOpacity?: number

  gradientColor?: never
  gradientOpacity?: never
}

type MagicCardProps = MagicCardGradientProps | MagicCardOrbProps
type ResetReason = "enter" | "leave" | "global" | "init"

function isOrbMode(props: MagicCardProps): props is MagicCardOrbProps {
  return props.mode === "orb"
}

/**
 * @param props.onPointerMove - Called when the pointer moves across the card.
 * @param props.onPointerEnter - Called when the pointer enters the card.
 * @param props.onPointerLeave - Called when the pointer leaves the card.
 */
export function MagicCard(props: MagicCardProps) {
  const {
    children,
    className,
    gradientSize = 200,
    gradientColor = "#262626",
    gradientOpacity = 0.8,
    gradientFrom = "#9E7AFF",
    gradientTo = "#FE8BBB",
    mode = "gradient",
    glowFrom: rawGlowFrom,
    glowTo: rawGlowTo,
    glowAngle: rawGlowAngle,
    glowSize: rawGlowSize,
    glowBlur: rawGlowBlur,
    glowOpacity: rawGlowOpacity,
    style,
    onPointerMove,
    onPointerEnter,
    onPointerLeave,
    ...rest
  } = props

  const glowFrom = isOrbMode(props) ? (rawGlowFrom ?? "#ee4f27") : "#ee4f27"
  const glowTo = isOrbMode(props) ? (rawGlowTo ?? "#6b21ef") : "#6b21ef"
  const glowAngle = isOrbMode(props) ? (rawGlowAngle ?? 90) : 90
  const glowSize = isOrbMode(props) ? (rawGlowSize ?? 420) : 420
  const glowBlur = isOrbMode(props) ? (rawGlowBlur ?? 60) : 60
  const glowOpacity = isOrbMode(props) ? (rawGlowOpacity ?? 0.9) : 0.9

  const prefersReducedMotion = useReducedMotion()

  const mouseX = useMotionValue(-gradientSize)
  const mouseY = useMotionValue(-gradientSize)

  const orbX = useSpring(mouseX, { stiffness: 250, damping: 30, mass: 0.6 })
  const orbY = useSpring(mouseY, { stiffness: 250, damping: 30, mass: 0.6 })
  const orbVisible = useSpring(0, { stiffness: 300, damping: 35 })

  const borderBackground = useMotionTemplate`
    linear-gradient(var(--color-background) 0 0) padding-box,
    radial-gradient(${gradientSize}px circle at ${mouseX}px ${mouseY}px,
      ${gradientFrom},
      ${gradientTo},
      var(--color-border) 100%
    ) border-box
  `

  const gradientBackground = useMotionTemplate`
    radial-gradient(${gradientSize}px circle at ${mouseX}px ${mouseY}px,
      ${gradientColor},
      transparent 100%
    )
  `

  const modeRef = useRef(mode)
  const glowOpacityRef = useRef(glowOpacity)
  const gradientSizeRef = useRef(gradientSize)
  const prefersReducedMotionRef = useRef(prefersReducedMotion)
  const detachGlobalListenersRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    modeRef.current = mode
  }, [mode])

  useEffect(() => {
    glowOpacityRef.current = glowOpacity
  }, [glowOpacity])

  useEffect(() => {
    gradientSizeRef.current = gradientSize
  }, [gradientSize])

  useEffect(() => {
    prefersReducedMotionRef.current = prefersReducedMotion
  }, [prefersReducedMotion])

  const detachGlobalListeners = useCallback(() => {
    detachGlobalListenersRef.current?.()
    detachGlobalListenersRef.current = null
  }, [])

  const reset = useCallback(
    (reason: ResetReason = "leave") => {
      if (reason !== "enter") {
        detachGlobalListeners()
      }

      const currentMode = modeRef.current

      if (currentMode === "orb") {
        if (reason === "enter" && !prefersReducedMotionRef.current) {
          orbVisible.set(glowOpacityRef.current)
        } else {
          orbVisible.set(0)
        }
        return
      }

      const off = -gradientSizeRef.current
      mouseX.set(off)
      mouseY.set(off)
    },
    [detachGlobalListeners, mouseX, mouseY, orbVisible]
  )

  const attachGlobalListeners = useCallback(() => {
    if (detachGlobalListenersRef.current) return

    const handleGlobalPointerOut = (e: PointerEvent) => {
      if (!e.relatedTarget) reset("global")
    }
    const handleBlur = () => reset("global")
    const handleVisibility = () => {
      if (document.visibilityState !== "visible") reset("global")
    }

    window.addEventListener("pointerout", handleGlobalPointerOut)
    window.addEventListener("blur", handleBlur)
    document.addEventListener("visibilitychange", handleVisibility)

    detachGlobalListenersRef.current = () => {
      window.removeEventListener("pointerout", handleGlobalPointerOut)
      window.removeEventListener("blur", handleBlur)
      document.removeEventListener("visibilitychange", handleVisibility)
    }
  }, [reset])

  const updatePointerPosition = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const rect = e.currentTarget.getBoundingClientRect()
      mouseX.set(e.clientX - rect.left)
      mouseY.set(e.clientY - rect.top)
    },
    [mouseX, mouseY]
  )

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      onPointerMove?.(e)
      if (prefersReducedMotionRef.current) return
      updatePointerPosition(e)
    },
    [onPointerMove, updatePointerPosition]
  )

  const handlePointerEnter = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      onPointerEnter?.(e)
      if (prefersReducedMotionRef.current) return
      updatePointerPosition(e)
      attachGlobalListeners()
      if (modeRef.current === "orb") {
        orbVisible.set(glowOpacityRef.current)
      }
    },
    [attachGlobalListeners, onPointerEnter, orbVisible, updatePointerPosition]
  )

  const handlePointerLeave = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      onPointerLeave?.(e)
      reset("leave")
    },
    [onPointerLeave, reset]
  )

  useEffect(() => {
    reset("init")
    if (prefersReducedMotion) {
      orbVisible.jump(0)
    }
    return detachGlobalListeners
  }, [detachGlobalListeners, orbVisible, prefersReducedMotion, reset])

  const gradientStyle: MotionStyle & { "--gradient-opacity"?: number } = {
    background: gradientBackground,
    "--gradient-opacity": gradientOpacity,
  }

  return (
    <motion.div
      {...rest}
      className={cn(
        "group focus-visible:ring-ring relative isolate overflow-hidden rounded-[inherit] border border-transparent focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset",
        className
      )}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerEnter={handlePointerEnter}
      style={{
        ...style,
        background: borderBackground,
      }}
    >
      <div
        aria-hidden="true"
        className="bg-background absolute inset-px z-20 rounded-[inherit]"
      />

      {mode === "gradient" && (
        <motion.div
          aria-hidden="true"
          suppressHydrationWarning
          className="pointer-events-none absolute inset-px z-30 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-(--gradient-opacity) motion-reduce:transition-none"
          style={gradientStyle}
        />
      )}

      {mode === "orb" && (
        <motion.div
          suppressHydrationWarning
          aria-hidden="true"
          className="pointer-events-none absolute z-30 mix-blend-multiply dark:mix-blend-screen"
          style={{
            width: glowSize,
            height: glowSize,
            x: orbX,
            y: orbY,
            translateX: "-50%",
            translateY: "-50%",
            borderRadius: 9999,
            filter: `blur(${glowBlur}px)`,
            opacity: orbVisible,
            background: `linear-gradient(${glowAngle}deg, ${glowFrom}, ${glowTo})`,
            willChange: "transform, opacity",
          }}
        />
      )}
      <div className="relative z-40">{children}</div>
    </motion.div>
  )
}
