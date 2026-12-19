"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { useTheme } from "next-themes"

import { getComponentPreviewUrls } from "@/config/component-previews"
import { cn } from "@/lib/utils"

export interface ComponentPreviewCardProps {
  name: string
  href: string
  slug: string
  description?: string
  hasPreview: boolean
  isStatic?: boolean
}

const INTERSECTION_THRESHOLD = 0.15

// Shared singleton subscription for prefers-reduced-motion across all cards.
const reducedMotionListeners = new Set<() => void>()
let reducedMotionMedia: MediaQueryList | null = null

function handleReducedMotionChange() {
  for (const listener of reducedMotionListeners) {
    listener()
  }
}

function subscribeReducedMotion(onStoreChange: () => void) {
  if (reducedMotionListeners.size === 0) {
    reducedMotionMedia = window.matchMedia("(prefers-reduced-motion: reduce)")
    reducedMotionMedia.addEventListener("change", handleReducedMotionChange)
  }
  reducedMotionListeners.add(onStoreChange)

  return () => {
    reducedMotionListeners.delete(onStoreChange)
    if (reducedMotionListeners.size === 0 && reducedMotionMedia) {
      reducedMotionMedia.removeEventListener(
        "change",
        handleReducedMotionChange
      )
      reducedMotionMedia = null
    }
  }
}

function getReducedMotionSnapshot() {
  return (
    reducedMotionMedia?.matches ??
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )
}

function getReducedMotionServerSnapshot() {
  return true
}

// Shared singleton subscription for document visibility across all cards.
const visibilityListeners = new Set<() => void>()

function handleVisibilityChange() {
  for (const listener of visibilityListeners) {
    listener()
  }
}

function subscribeVisibility(onStoreChange: () => void) {
  if (visibilityListeners.size === 0) {
    document.addEventListener("visibilitychange", handleVisibilityChange)
  }
  visibilityListeners.add(onStoreChange)

  return () => {
    visibilityListeners.delete(onStoreChange)
    if (visibilityListeners.size === 0) {
      document.removeEventListener("visibilitychange", handleVisibilityChange)
    }
  }
}

function getVisibilitySnapshot() {
  return document.visibilityState === "visible"
}

function getVisibilityServerSnapshot() {
  return true
}

// Shared IntersectionObserver across all animated gallery cards.
const intersectionCallbacks = new Map<Element, (visible: boolean) => void>()
let sharedObserver: IntersectionObserver | null = null

function observeCardVisibility(
  node: Element,
  callback: (visible: boolean) => void
) {
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const cb = intersectionCallbacks.get(entry.target)
          if (cb) {
            cb(
              entry.isIntersecting &&
                entry.intersectionRatio >= INTERSECTION_THRESHOLD
            )
          }
        }
      },
      {
        threshold: INTERSECTION_THRESHOLD,
      }
    )
  }

  intersectionCallbacks.set(node, callback)
  sharedObserver.observe(node)

  return () => {
    intersectionCallbacks.delete(node)
    sharedObserver?.unobserve(node)
    if (intersectionCallbacks.size === 0 && sharedObserver) {
      sharedObserver.disconnect()
      sharedObserver = null
    }
  }
}

function subscribeHydrated() {
  return () => {}
}

export function ComponentPreviewCard({
  name,
  href,
  slug,
  description,
  hasPreview,
  isStatic = false,
}: ComponentPreviewCardProps) {
  const { resolvedTheme } = useTheme()
  const cardRef = React.useRef<HTMLAnchorElement>(null)
  const [inView, setInView] = React.useState(false)

  const hydrated = React.useSyncExternalStore(
    subscribeHydrated,
    () => true,
    () => false
  )
  const prefersReducedMotion = React.useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  )
  const isPageVisible = React.useSyncExternalStore(
    subscribeVisibility,
    getVisibilitySnapshot,
    getVisibilityServerSnapshot
  )

  const activeTheme: "light" | "dark" =
    resolvedTheme === "dark" ? "dark" : "light"
  const shouldMountVideo =
    hasPreview && !isStatic && hydrated && inView && !prefersReducedMotion
  React.useEffect(() => {
    if (!hasPreview || isStatic) {
      return
    }

    const node = cardRef.current
    if (!node) {
      return
    }

    return observeCardVisibility(node, setInView)
  }, [hasPreview, isStatic])

  const urls = hasPreview ? getComponentPreviewUrls(slug) : null

  return (
    <Link
      ref={cardRef}
      href={href}
      className="group border-border/70 bg-card hover:border-foreground/25 focus-visible:ring-ring flex flex-col overflow-hidden rounded-xl border transition-colors focus-visible:ring-2 focus-visible:outline-none"
    >
      <div className="bg-muted/30 border-border/50 relative aspect-[16/10] w-full overflow-hidden border-b">
        {urls ? (
          <>
            <Image
              src={urls.light.webp}
              alt=""
              width={640}
              height={400}
              unoptimized
              loading="lazy"
              decoding="async"
              aria-hidden="true"
              className="size-full object-cover dark:hidden"
            />
            <Image
              src={urls.dark.webp}
              alt=""
              width={640}
              height={400}
              unoptimized
              loading="lazy"
              decoding="async"
              aria-hidden="true"
              className="hidden size-full object-cover dark:block"
            />
            {shouldMountVideo ? (
              <PreviewVideo
                key={activeTheme}
                urls={urls[activeTheme]}
                playing={isPageVisible}
              />
            ) : null}
          </>
        ) : (
          <div className="flex size-full items-center justify-center px-6 text-center">
            <span className="text-muted-foreground/70 text-sm font-medium">
              {name}
            </span>
          </div>
        )}
      </div>
      <div className="flex flex-col gap-0.5 px-3.5 py-3">
        <span className="text-foreground group-hover:text-foreground text-sm font-medium tracking-tight">
          {name}
        </span>
        {description ? (
          <span className="text-muted-foreground line-clamp-1 text-xs">
            {description}
          </span>
        ) : null}
      </div>
    </Link>
  )
}

function PreviewVideo({
  urls,
  playing,
}: {
  urls: ReturnType<typeof getComponentPreviewUrls>["light" | "dark"]
  playing: boolean
}) {
  const videoRef = React.useRef<HTMLVideoElement>(null)
  const [ready, setReady] = React.useState(false)
  React.useEffect(() => {
    const video = videoRef.current
    if (!video) return
    if (playing) {
      video.play().catch(() => setReady(false))
    } else {
      video.pause()
    }
  }, [playing])

  return (
    <video
      ref={videoRef}
      muted
      loop
      playsInline
      autoPlay={playing}
      preload="none"
      aria-hidden="true"
      poster={urls.webp}
      onPlaying={() => setReady(true)}
      onError={() => setReady(false)}
      className={cn(
        "pointer-events-none absolute inset-0 size-full object-cover transition-opacity duration-150",
        ready ? "opacity-100" : "opacity-0"
      )}
    >
      <source src={urls.webm} type="video/webm" />
      <source src={urls.mp4} type="video/mp4" />
    </video>
  )
}
