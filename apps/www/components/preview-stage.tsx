"use client"

import * as React from "react"
import { ThemeProvider } from "next-themes"

export interface PreviewStageProps {
  theme: "light" | "dark"
  scrollable?: boolean
  extraScrollHeight?: boolean
  armed?: boolean
  fixedScale?: number
  stageClassName?: string
  children: React.ReactNode
}

declare global {
  interface Window {
    __previewMount?: () => void
    __previewRemount?: () => void
  }
}

const STAGE_PADDING = 64
const MIN_SCALE = 0.35

export function PreviewStage({
  theme,
  scrollable = false,
  extraScrollHeight = false,
  armed = false,
  fixedScale,
  stageClassName,
  children,
}: PreviewStageProps) {
  const contentRef = React.useRef<HTMLDivElement>(null)
  const [scale, setScale] = React.useState(fixedScale ?? 1)
  const [isMounted, setIsMounted] = React.useState(!armed)
  const [mountKey, setMountKey] = React.useState(0)

  React.useEffect(() => {
    const root = document.documentElement
    const hadLight = root.classList.contains("light")
    const hadDark = root.classList.contains("dark")
    const prevColorScheme = root.style.colorScheme

    const applyRootTheme = () => {
      root.classList.remove("light", "dark")
      root.classList.add(theme)
      root.style.colorScheme = theme
    }

    // Apply immediately and again on the next frame so it wins over root
    // ThemeProvider hydration without touching localStorage.
    applyRootTheme()
    const rafId = window.requestAnimationFrame(applyRootTheme)

    return () => {
      window.cancelAnimationFrame(rafId)
      root.classList.remove("light", "dark")
      if (hadLight) {
        root.classList.add("light")
      }
      if (hadDark) {
        root.classList.add("dark")
      }
      root.style.colorScheme = prevColorScheme
    }
  }, [theme])

  React.useEffect(() => {
    const triggerMount = () => {
      setIsMounted(true)
      setMountKey((prev) => prev + 1)
    }

    window.__previewMount = triggerMount
    window.__previewRemount = triggerMount

    return () => {
      if (window.__previewMount === triggerMount) {
        window.__previewMount = undefined
      }
      if (window.__previewRemount === triggerMount) {
        window.__previewRemount = undefined
      }
    }
  }, [])

  React.useEffect(() => {
    if (scrollable || !isMounted || typeof fixedScale === "number") {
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
  }, [scrollable, isMounted, fixedScale])

  const effectiveScale = typeof fixedScale === "number" ? fixedScale : scale

  const renderedChildren = isMounted ? (
    <React.Fragment key={mountKey}>
      <React.Suspense fallback={null}>{children}</React.Suspense>
    </React.Fragment>
  ) : null

  return (
    <ThemeProvider
      attribute="class"
      forcedTheme={theme}
      enableSystem={false}
      disableTransitionOnChange
      storageKey="__magicui_preview_isolated__"
    >
      {scrollable ? (
        <div
          data-preview-stage="scrollable"
          translate="no"
          data-preview-armed={isMounted ? "mounted" : "waiting"}
          style={{ colorScheme: theme }}
          className={
            extraScrollHeight
              ? `${theme} bg-background text-foreground relative min-h-[260vh] w-full ${stageClassName ?? ""}`
              : `${theme} bg-background text-foreground relative min-h-screen w-full ${stageClassName ?? ""}`
          }
        >
          {extraScrollHeight ? (
            <div className="sticky top-0 flex h-screen w-full items-center justify-center p-8">
              {renderedChildren}
            </div>
          ) : (
            renderedChildren
          )}
        </div>
      ) : (
        <div
          data-preview-stage="centered"
          translate="no"
          data-preview-armed={isMounted ? "mounted" : "waiting"}
          style={{ colorScheme: theme }}
          className={`${theme} bg-background text-foreground relative flex h-screen w-screen items-center justify-center overflow-hidden p-8 ${stageClassName ?? ""}`}
        >
          <div
            ref={contentRef}
            className={
              typeof fixedScale === "number"
                ? "flex items-center justify-center"
                : "flex w-full max-w-[896px] items-center justify-center"
            }
            style={{
              transform:
                effectiveScale !== 1 ? `scale(${effectiveScale})` : undefined,
              transformOrigin: "center center",
            }}
          >
            {renderedChildren}
          </div>
        </div>
      )}
    </ThemeProvider>
  )
}
