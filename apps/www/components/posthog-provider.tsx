"use client"

import posthog from "posthog-js"
import { PostHogProvider } from "posthog-js/react"

import { initPostHog, isPostHogEnabled } from "@/lib/posthog"

initPostHog()

export function PHProvider({ children }: { children: React.ReactNode }) {
  if (!isPostHogEnabled) {
    return children
  }

  return <PostHogProvider client={posthog}>{children}</PostHogProvider>
}
