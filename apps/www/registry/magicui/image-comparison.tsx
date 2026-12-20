"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react"
import { ChevronsLeftRight, ChevronsUpDown } from "lucide-react"
import {
  motion,
  useReducedMotion,
  useSpring,
  useTransform,
  type HTMLMotionProps,
  type MotionValue,
  type SpringOptions,
} from "motion/react"

import { cn } from "@/lib/utils"

type Orientation = "horizontal" | "vertical"
type ComparisonPosition = "before" | "after"

interface ImageComparisonContextValue {
  ariaLabel: string
  getTargetPosition: () => number
  isDragging: boolean
  motionPosition: MotionValue<number>
  orientation: Orientation
  sliderPosition: number
  step: number
  updatePosition: (nextPosition: number, immediate?: boolean) => void
}

const ImageComparisonContext =
  createContext<ImageComparisonContextValue | null>(null)

function useImageComparisonContext(componentName: string) {
  const context = useContext(ImageComparisonContext)
  if (!context) {
    throw new Error(
      `${componentName} must be used within an <ImageComparison> component.`
    )
  }
  return context
}

const DEFAULT_SPRING_OPTIONS: SpringOptions = {
  stiffness: 320,
  damping: 32,
  mass: 0.4,
}

function clampPosition(value: number): number {
  if (!Number.isFinite(value)) {
    return 50
  }
  return Math.min(100, Math.max(0, value))
}

export interface ImageComparisonProps extends ComponentPropsWithoutRef<"div"> {
  children: ReactNode
  /**
   * Initial slider position from 0 to 100 when uncontrolled.
   * @default 50
   */
  defaultPosition?: number
  /**
   * Controlled slider position from 0 to 100.
   */
  position?: number
  /**
   * Callback invoked whenever the slider position changes.
   */
  onPositionChange?: (position: number) => void
  /**
   * Enables scrubbing on mouse hover without clicking or dragging.
   * @default false
   */
  enableHover?: boolean
  /**
   * Split direction for the comparison slider.
   * @default "horizontal"
   */
  orientation?: Orientation
  /**
   * Percentage increment for keyboard arrow navigation.
   * @default 5
   */
  step?: number
  /**
   * Motion spring configuration for smooth click, keyboard, and hover transitions.
   */
  springOptions?: SpringOptions
  /**
   * Accessible label applied to the slider handle.
   * @default "Image comparison slider"
   */
  ariaLabel?: string
}

export function ImageComparison({
  children,
  className,
  defaultPosition = 50,
  position,
  onPositionChange,
  enableHover = false,
  orientation = "horizontal",
  step = 5,
  springOptions = DEFAULT_SPRING_OPTIONS,
  ariaLabel = "Image comparison slider",
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  ...props
}: ImageComparisonProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const isDraggingRef = useRef(false)
  const shouldReduceMotion = useReducedMotion()

  const isControlled = position !== undefined
  const initialPosition = clampPosition(
    isControlled ? position : defaultPosition
  )

  const targetPositionRef = useRef(initialPosition)
  const [internalPosition, setInternalPosition] = useState(initialPosition)
  const [isDragging, setIsDragging] = useState(false)

  const sliderPosition = isControlled
    ? clampPosition(position)
    : internalPosition

  const motionPosition = useSpring(initialPosition, springOptions)

  useEffect(() => {
    if (!isControlled) {
      return
    }
    const clamped = clampPosition(position)
    targetPositionRef.current = clamped
    if (isDraggingRef.current || shouldReduceMotion) {
      motionPosition.jump(clamped)
      return
    }
    motionPosition.set(clamped)
  }, [isControlled, position, motionPosition, shouldReduceMotion])

  const getTargetPosition = useCallback(
    () => (isControlled ? clampPosition(position) : targetPositionRef.current),
    [isControlled, position]
  )

  const updatePosition = useCallback(
    (nextPosition: number, immediate = false) => {
      const clamped = clampPosition(nextPosition)
      if (isControlled) {
        onPositionChange?.(clamped)
        return
      }
      targetPositionRef.current = clamped

      if (immediate || shouldReduceMotion) {
        motionPosition.jump(clamped)
      } else {
        motionPosition.set(clamped)
      }

      setInternalPosition((prev) =>
        Math.round(prev) === Math.round(clamped) ? prev : clamped
      )
      onPositionChange?.(clamped)
    },
    [isControlled, motionPosition, onPositionChange, shouldReduceMotion]
  )

  const getPositionFromPointer = useCallback(
    (clientX: number, clientY: number): number | null => {
      const container = containerRef.current
      if (!container) {
        return null
      }
      const rect = container.getBoundingClientRect()
      if (orientation === "vertical") {
        if (rect.height <= 0) {
          return null
        }
        return clampPosition(((clientY - rect.top) / rect.height) * 100)
      }
      if (rect.width <= 0) {
        return null
      }
      return clampPosition(((clientX - rect.left) / rect.width) * 100)
    },
    [orientation]
  )

  const handlePointerDown = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      onPointerDown?.(event)
      if (event.defaultPrevented) {
        return
      }
      if (event.pointerType === "mouse" && event.button !== 0) {
        return
      }

      isDraggingRef.current = true
      setIsDragging(true)

      if (typeof event.currentTarget.setPointerCapture === "function") {
        event.currentTarget.setPointerCapture(event.pointerId)
      }

      const next = getPositionFromPointer(event.clientX, event.clientY)
      if (next !== null) {
        updatePosition(next, false)
      }
    },
    [getPositionFromPointer, onPointerDown, updatePosition]
  )

  const handlePointerMove = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      onPointerMove?.(event)
      if (event.defaultPrevented) {
        return
      }

      if (isDraggingRef.current) {
        const next = getPositionFromPointer(event.clientX, event.clientY)
        if (next !== null) {
          updatePosition(next, true)
        }
        return
      }

      if (enableHover && event.pointerType === "mouse") {
        const next = getPositionFromPointer(event.clientX, event.clientY)
        if (next !== null) {
          updatePosition(next, false)
        }
      }
    },
    [enableHover, getPositionFromPointer, onPointerMove, updatePosition]
  )

  const endDrag = useCallback((event: PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) {
      return
    }
    isDraggingRef.current = false
    setIsDragging(false)

    if (
      typeof event.currentTarget.hasPointerCapture === "function" &&
      event.currentTarget.hasPointerCapture(event.pointerId)
    ) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }, [])

  const handlePointerUp = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      onPointerUp?.(event)
      endDrag(event)
    },
    [endDrag, onPointerUp]
  )

  const handlePointerCancel = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      onPointerCancel?.(event)
      endDrag(event)
    },
    [endDrag, onPointerCancel]
  )

  return (
    <ImageComparisonContext.Provider
      value={{
        ariaLabel,
        getTargetPosition,
        isDragging,
        motionPosition,
        orientation,
        sliderPosition,
        step,
        updatePosition,
      }}
    >
      <div
        ref={containerRef}
        data-orientation={orientation}
        data-dragging={isDragging ? "" : undefined}
        className={cn(
          "relative touch-none overflow-hidden select-none",
          orientation === "vertical" ? "cursor-ns-resize" : "cursor-ew-resize",
          className
        )}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        {...props}
      >
        {children}
      </div>
    </ImageComparisonContext.Provider>
  )
}

function useComparisonClipPath(position: ComparisonPosition) {
  const { motionPosition, orientation } = useImageComparisonContext(
    "ImageComparisonContent"
  )

  return useTransform(motionPosition, (value) => {
    if (orientation === "vertical") {
      return position === "before"
        ? `inset(0 0 ${100 - value}% 0)`
        : `inset(${value}% 0 0 0)`
    }
    return position === "before"
      ? `inset(0 ${100 - value}% 0 0)`
      : `inset(0 0 0 ${value}%)`
  })
}

export interface ImageComparisonImageProps extends Omit<
  HTMLMotionProps<"img">,
  "style"
> {
  position: ComparisonPosition
  alt: string
  style?: HTMLMotionProps<"img">["style"]
}

export function ImageComparisonImage({
  className,
  position,
  alt,
  style,
  ...props
}: ImageComparisonImageProps) {
  const clipPath = useComparisonClipPath(position)

  return (
    <motion.img
      alt={alt}
      draggable={false}
      className={cn(
        "pointer-events-none block h-full w-full object-cover select-none",
        position === "before" ? "absolute inset-0 z-10" : "relative z-0",
        className
      )}
      style={{
        ...style,
        clipPath,
        WebkitClipPath: clipPath,
      }}
      {...props}
    />
  )
}

export interface ImageComparisonContentProps extends Omit<
  HTMLMotionProps<"div">,
  "style"
> {
  position: ComparisonPosition
  style?: HTMLMotionProps<"div">["style"]
}

export function ImageComparisonContent({
  className,
  position,
  style,
  children,
  ...props
}: ImageComparisonContentProps) {
  const clipPath = useComparisonClipPath(position)

  return (
    <motion.div
      className={cn(
        "h-full w-full",
        position === "before" ? "absolute inset-0 z-10" : "relative z-0",
        className
      )}
      style={{
        ...style,
        clipPath,
        WebkitClipPath: clipPath,
      }}
      {...props}
    >
      {children}
    </motion.div>
  )
}

export interface ImageComparisonSliderProps extends Omit<
  HTMLMotionProps<"div">,
  "children" | "style"
> {
  children?: ReactNode
  handleClassName?: string
  style?: HTMLMotionProps<"div">["style"]
}

export function ImageComparisonSlider({
  className,
  handleClassName,
  children,
  onKeyDown,
  style,
  "aria-label": ariaLabelProp,
  ...props
}: ImageComparisonSliderProps) {
  const {
    ariaLabel,
    getTargetPosition,
    isDragging,
    motionPosition,
    orientation,
    sliderPosition,
    step,
    updatePosition,
  } = useImageComparisonContext("ImageComparisonSlider")

  const offset = useTransform(motionPosition, (value) => `${value}%`)
  const isVertical = orientation === "vertical"
  const roundedPosition = Math.round(sliderPosition)

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(event)
      if (event.defaultPrevented) {
        return
      }

      const delta = event.shiftKey ? step * 2 : step
      const current = getTargetPosition()

      switch (event.key) {
        case "ArrowLeft":
        case "ArrowUp":
          event.preventDefault()
          updatePosition(current - delta, false)
          break
        case "ArrowRight":
        case "ArrowDown":
          event.preventDefault()
          updatePosition(current + delta, false)
          break
        case "PageUp":
          event.preventDefault()
          updatePosition(current + step * 2, false)
          break
        case "PageDown":
          event.preventDefault()
          updatePosition(current - step * 2, false)
          break
        case "Home":
          event.preventDefault()
          updatePosition(0, false)
          break
        case "End":
          event.preventDefault()
          updatePosition(100, false)
          break
        default:
          break
      }
    },
    [getTargetPosition, onKeyDown, step, updatePosition]
  )

  return (
    <motion.div
      role="slider"
      tabIndex={0}
      aria-label={ariaLabelProp ?? ariaLabel}
      aria-orientation={orientation}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={roundedPosition}
      aria-valuetext={`${roundedPosition}%`}
      data-orientation={orientation}
      data-dragging={isDragging ? "" : undefined}
      onKeyDown={handleKeyDown}
      className={cn(
        "group/slider absolute z-20 flex items-center justify-center bg-white/90 shadow-[0_0_0_1px_rgba(0,0,0,0.12),0_0_12px_rgba(0,0,0,0.22)]",
        children
          ? "focus-visible:outline-ring focus-visible:outline-2 focus-visible:outline-offset-2"
          : "outline-none",
        isVertical
          ? "inset-x-0 h-0.5 -translate-y-1/2 cursor-ns-resize"
          : "inset-y-0 w-0.5 -translate-x-1/2 cursor-ew-resize",
        className
      )}
      style={{
        ...style,
        ...(isVertical ? { top: offset } : { left: offset }),
      }}
      {...props}
    >
      {children ?? (
        <div
          className={cn(
            "border-border/80 bg-background/95 text-foreground group-focus-visible/slider:ring-ring group-focus-visible/slider:ring-offset-background flex size-9 shrink-0 items-center justify-center rounded-full border shadow-md backdrop-blur-sm transition-transform duration-150 group-hover/slider:scale-105 group-focus-visible/slider:ring-2 group-focus-visible/slider:ring-offset-2 motion-reduce:transform-none motion-reduce:transition-none",
            isDragging && "ring-ring/40 scale-110 ring-2",
            handleClassName
          )}
        >
          {isVertical ? (
            <ChevronsUpDown className="size-4" aria-hidden="true" />
          ) : (
            <ChevronsLeftRight className="size-4" aria-hidden="true" />
          )}
        </div>
      )}
    </motion.div>
  )
}

function getLabelPositionClassName(
  orientation: Orientation,
  position: ComparisonPosition
) {
  if (orientation === "vertical") {
    return position === "before" ? "top-3 left-3" : "bottom-3 left-3"
  }
  return position === "before" ? "top-3 left-3" : "top-3 right-3"
}

export interface ImageComparisonLabelProps extends Omit<
  HTMLMotionProps<"span">,
  "style"
> {
  position: ComparisonPosition
  style?: HTMLMotionProps<"span">["style"]
}

export function ImageComparisonLabel({
  className,
  position,
  style,
  children,
  ...props
}: ImageComparisonLabelProps) {
  const { motionPosition, orientation } = useImageComparisonContext(
    "ImageComparisonLabel"
  )

  const opacity = useTransform(
    motionPosition,
    position === "before" ? [8, 18] : [82, 92],
    position === "before" ? [0, 1] : [1, 0]
  )

  const positionClassName = getLabelPositionClassName(orientation, position)

  return (
    <motion.span
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute z-10 rounded-full border border-white/15 bg-black/55 px-2.5 py-1 text-xs font-medium tracking-tight text-white shadow-sm backdrop-blur-md",
        positionClassName,
        className
      )}
      style={{
        ...style,
        opacity,
      }}
      {...props}
    >
      {children}
    </motion.span>
  )
}
