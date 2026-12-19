"use client"

import * as React from "react"
import { useTheme } from "next-themes"

interface PreviewStageProps {
  theme: "light" | "dark"
  scrollable?: boolean
  extraScrollHeight?: boolean
  children: React.ReactNode
}

const STAGE_PADDING = 64
const MIN_SCALE = 0.35

export function PreviewStage({
  theme,
  scrollable = false,
  extraScrollHeight = false,
  children,
}: PreviewStageProps) {
  const { setTheme } = useTheme()
  const contentRef = React.useRef<HTMLDivElement>(null)
  const [scale, setScale] = React.useState(1)

  React.useLayoutEffect(() => {
    const root = document.documentElement
    root.classList.remove("light", "dark")
    root.classList.add(theme)
    root.style.colorScheme = theme
    setTheme(theme)
  }, [theme, setTheme])

  React.useEffect(() => {
    if (scrollable) {
      return
    }

    const node = contentRef.current
    if (!node) {
      return
    }

    const updateScale = () => {
      const availWidth = Math.max(1, window.innerWidth - STAGE_PADDING)
      const availHeight = Math.max(1, window.innerHeight - STAGE_PADDING)
      const contentWidth = Math.max(node.scrollWidth, node.offsetWidth, 1)
      const contentHeight = Math.max(node.scrollHeight, node.offsetHeight, 1)

      const nextScale = Math.max(
        MIN_SCALE,
        Math.min(1, availWidth / contentWidth, availHeight / contentHeight)
      )
      setScale((prev) =>
        Math.abs(prev - nextScale) < 0.01 ? prev : Number(nextScale.toFixed(3))
      )
    }

    updateScale()

    const observer = new ResizeObserver(updateScale)
    observer.observe(node)
    window.addEventListener("resize", updateScale)

    return () => {
      observer.disconnect()
      window.removeEventListener("resize", updateScale)
    }
  }, [scrollable])

  if (scrollable) {
    return (
      <div
        data-preview-stage="scrollable"
        className={
          extraScrollHeight
            ? "bg-background relative min-h-[260vh] w-full"
            : "bg-background relative min-h-screen w-full"
        }
      >
        {extraScrollHeight ? (
          <div className="sticky top-0 flex h-screen w-full items-center justify-center p-8">
            <React.Suspense fallback={null}>{children}</React.Suspense>
          </div>
        ) : (
          <React.Suspense fallback={null}>{children}</React.Suspense>
        )}
      </div>
    )
  }

  return (
    <div
      data-preview-stage="centered"
      className="bg-background relative flex h-screen w-screen items-center justify-center overflow-hidden p-8"
    >
      <div
        ref={contentRef}
        className="flex w-full max-w-[896px] items-center justify-center"
        style={{
          transform: scale < 1 ? `scale(${scale})` : undefined,
          transformOrigin: "center center",
        }}
      >
        <React.Suspense fallback={null}>{children}</React.Suspense>
      </div>
    </div>
  )
}
