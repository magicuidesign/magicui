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
}

function subscribeReducedMotion(onStoreChange: () => void) {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)")
  media.addEventListener("change", onStoreChange)
  return () => media.removeEventListener("change", onStoreChange)
}

function getReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

function getReducedMotionServerSnapshot() {
  return true
}

function subscribeVisibility(onStoreChange: () => void) {
  document.addEventListener("visibilitychange", onStoreChange)
  return () => document.removeEventListener("visibilitychange", onStoreChange)
}

function getVisibilitySnapshot() {
  return document.visibilityState === "visible"
}

function getVisibilityServerSnapshot() {
  return true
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
}: ComponentPreviewCardProps) {
  const { resolvedTheme } = useTheme()
  const cardRef = React.useRef<HTMLAnchorElement>(null)
  const videoRef = React.useRef<HTMLVideoElement>(null)
  const [inView, setInView] = React.useState(false)
  const [readyTheme, setReadyTheme] = React.useState<"light" | "dark" | null>(
    null
  )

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
    hasPreview && hydrated && inView && !prefersReducedMotion
  const shouldPlayVideo = shouldMountVideo && isPageVisible
  const isVideoReady = readyTheme === activeTheme

  React.useEffect(() => {
    if (!hasPreview) {
      return
    }

    const node = cardRef.current
    if (!node) {
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        setInView(Boolean(entry?.isIntersecting))
      },
      {
        rootMargin: "100px 0px",
        threshold: 0.15,
      }
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [hasPreview])

  React.useEffect(() => {
    const video = videoRef.current
    if (!video) {
      return
    }

    if (shouldPlayVideo) {
      video.play().catch(() => {})
    } else {
      video.pause()
    }
  }, [shouldPlayVideo, activeTheme])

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
              <video
                key={activeTheme}
                ref={videoRef}
                muted
                loop
                playsInline
                autoPlay
                preload="none"
                aria-hidden="true"
                tabIndex={-1}
                poster={urls[activeTheme].webp}
                onLoadedData={() => setReadyTheme(activeTheme)}
                onPlaying={() => setReadyTheme(activeTheme)}
                className={cn(
                  "pointer-events-none absolute inset-0 size-full object-cover transition-opacity duration-300",
                  isVideoReady ? "opacity-100" : "opacity-0"
                )}
              >
                <source src={urls[activeTheme].webm} type="video/webm" />
                <source src={urls[activeTheme].mp4} type="video/mp4" />
              </video>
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
