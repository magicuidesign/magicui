"use client"

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react"

import { cn } from "@/lib/utils"

interface FlickeringGridProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Size of each square in the grid. */
  squareSize?: number
  /** Gap between squares in the grid. */
  gridGap?: number
  /** Probability of a square flickering. */
  flickerChance?: number
  /** Color of the squares. */
  color?: string
  /** Width of the canvas. */
  width?: number
  /** Height of the canvas. */
  height?: number
  /** Additional CSS classes for the canvas. */
  className?: string
  /** Maximum opacity of the squares. */
  maxOpacity?: number
}

export const FlickeringGrid: React.FC<FlickeringGridProps> = ({
  squareSize = 4,
  gridGap = 6,
  flickerChance = 0.3,
  color = "rgb(0, 0, 0)",
  width,
  height,
  className,
  maxOpacity = 0.3,
  ...props
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 })

  const memoizedColor = useMemo(() => {
    const toRGBA = (color: string) => {
      if (typeof window === "undefined") {
        return `rgba(0, 0, 0,`
      }
      const canvas = document.createElement("canvas")
      canvas.width = canvas.height = 1
      const ctx = canvas.getContext("2d")
      if (!ctx) return "rgba(255, 0, 0,"
      ctx.fillStyle = color
      ctx.fillRect(0, 0, 1, 1)
      const [r, g, b] = Array.from(ctx.getImageData(0, 0, 1, 1).data)
      return `rgba(${r}, ${g}, ${b},`
    }
    return toRGBA(color)
  }, [color])

  const setupCanvas = useCallback(
    (canvas: HTMLCanvasElement, width: number, height: number) => {
      const dpr = window.devicePixelRatio || 1
      canvas.width = width * dpr
      canvas.height = height * dpr
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      const cols = Math.ceil(width / (squareSize + gridGap))
      const rows = Math.ceil(height / (squareSize + gridGap))

      const squares = new Float32Array(cols * rows)
      for (let i = 0; i < squares.length; i++) {
        squares[i] = Math.random() * maxOpacity
      }

      return { cols, rows, squares, dpr }
    },
    [squareSize, gridGap, maxOpacity]
  )

  const updateSquares = useCallback(
    (squares: Float32Array, deltaTime: number) => {
      for (let i = 0; i < squares.length; i++) {
        if (Math.random() < flickerChance * deltaTime) {
          squares[i] = Math.random() * maxOpacity
        }
      }
    },
    [flickerChance, maxOpacity]
  )

  const drawGrid = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      width: number,
      height: number,
      cols: number,
      rows: number,
      squares: Float32Array,
      dpr: number
    ) => {
      ctx.clearRect(0, 0, width, height)
      ctx.fillStyle = "transparent"
      ctx.fillRect(0, 0, width, height)

      for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
          const opacity = squares[i * rows + j]
          ctx.fillStyle = `${memoizedColor}${opacity})`
          ctx.fillRect(
            i * (squareSize + gridGap) * dpr,
            j * (squareSize + gridGap) * dpr,
            squareSize * dpr,
            squareSize * dpr
          )
        }
      }
    },
    [memoizedColor, squareSize, gridGap]
  )

  useEffect(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !container || !ctx) return

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    let inView = false
    let animationFrameId: number | null = null
    let lastTime = 0

    const resize = () => {
      const newWidth = width || container.clientWidth
      const newHeight = height || container.clientHeight
      setCanvasSize({ width: newWidth, height: newHeight })
      return setupCanvas(canvas, newWidth, newHeight)
    }

    let grid = resize()
    const draw = () => {
      drawGrid(
        ctx,
        canvas.width,
        canvas.height,
        grid.cols,
        grid.rows,
        grid.squares,
        grid.dpr
      )
    }

    const animate = (time: number) => {
      updateSquares(grid.squares, (time - lastTime) / 1000)
      lastTime = time
      draw()
      animationFrameId = requestAnimationFrame(animate)
    }

    const syncAnimation = () => {
      const visible = inView && !document.hidden
      if (visible && !motion.matches) {
        if (animationFrameId !== null) return
        lastTime = performance.now()
        animationFrameId = requestAnimationFrame(animate)
      } else {
        if (animationFrameId !== null) cancelAnimationFrame(animationFrameId)
        animationFrameId = null
        if (visible) draw()
      }
    }

    const resizeObserver = new ResizeObserver(() => {
      grid = resize()
      syncAnimation()
    })
    resizeObserver.observe(container)

    const intersectionObserver = new IntersectionObserver((entries) => {
      inView = entries.at(-1)?.isIntersecting ?? false
      syncAnimation()
    })
    intersectionObserver.observe(canvas)
    motion.addEventListener("change", syncAnimation)
    document.addEventListener("visibilitychange", syncAnimation)

    return () => {
      if (animationFrameId !== null) cancelAnimationFrame(animationFrameId)
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      motion.removeEventListener("change", syncAnimation)
      document.removeEventListener("visibilitychange", syncAnimation)
    }
  }, [setupCanvas, updateSquares, drawGrid, width, height])

  return (
    <div
      ref={containerRef}
      className={cn(`h-full w-full ${className}`)}
      {...props}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none"
        style={{
          width: canvasSize.width,
          height: canvasSize.height,
        }}
      />
    </div>
  )
}
