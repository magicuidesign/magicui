import posthog, {
  type CaptureResult,
  type SupportedWebVitalsMetrics,
} from "posthog-js"

type PostHogPropertyValue = string | number | boolean | null

export type PostHogEventProperties = Record<string, PostHogPropertyValue>

const posthogApiKey = process.env.NEXT_PUBLIC_POSTHOG_API_KEY?.trim() ?? ""

export const isPostHogEnabled = posthogApiKey.length > 0

let hasInitializedPostHog = false

const coreVitals = ["LCP", "INP", "CLS"] satisfies SupportedWebVitalsMetrics[]
const publicPath =
  /^\/(?:(?:docs|blog|showcase|preview|examples)(?:\/[a-z0-9-]+)*)?$/

function pagePath(path: unknown) {
  return typeof path === "string" && publicPath.test(path) ? path : undefined
}

export function getCopyPageProperties() {
  return {
    $pathname: window.location.pathname,
    $current_url: window.location.href,
    // PostHog overwrites $pageview_id at capture. Restore it in before_send.
    copy_pageview_id: posthog.getPageViewId() ?? null,
  }
}

// Chrome marks <html> and wraps each text in <font>. Edge marks each element.
const translatorMarker =
  'html.translated-ltr, html.translated-rtl, [_msttexthash], body font[style*="vertical-align: inherit"]'

/** A page translator moves text nodes that React owns, and React then throws. */
function isPageTranslated() {
  return (
    typeof document !== "undefined" &&
    document.querySelector(translatorMarker) !== null
  )
}

export function filterPostHogEvent(
  data: CaptureResult,
  documentPath: string
): CaptureResult | null {
  const { event, properties, uuid, timestamp } = data
  if (event === "$exception") {
    return {
      ...data,
      properties: { ...properties, page_translated: isPageTranslated() },
    }
  }
  if (
    (event === "copy_source_code" || event === "copy_usage_code") &&
    "copy_pageview_id" in properties
  ) {
    const { copy_pageview_id, ...rest } = properties
    return {
      ...data,
      properties: { ...rest, $pageview_id: copy_pageview_id ?? undefined },
    }
  }
  if (event !== "$web_vitals" && event !== "copy_npm_command") return data

  const context = {
    token: properties.token,
    distinct_id: properties.distinct_id,
    $device_id: properties.$device_id,
    $is_identified: properties.$is_identified,
    $session_id: properties.$session_id,
    $window_id: properties.$window_id,
    $process_person_profile: properties.$process_person_profile,
    $host: properties.$host,
    $device_type: properties.$device_type,
    $browser: properties.$browser,
  }

  const envelope = { event, uuid, timestamp }
  if (event === "copy_npm_command") {
    return {
      ...envelope,
      properties: {
        ...context,
        command: properties.command,
        pm: properties.pm,
        $pathname: pagePath(properties.$pathname),
        $referring_domain: properties.$referring_domain,
        $session_entry_pathname: pagePath(properties.$session_entry_pathname),
        $session_entry_referring_domain:
          properties.$session_entry_referring_domain,
      },
    }
  }

  const metrics: Record<string, number> = {}
  for (const metric of coreVitals) {
    const key = `$web_vitals_${metric}_value`
    const value = properties[key]
    if (typeof value === "number" && Number.isFinite(value) && value >= 0) {
      metrics[key] = value
    }
  }
  if (Object.keys(metrics).length === 0) return null
  return {
    ...envelope,
    properties: { ...context, $pathname: pagePath(documentPath), ...metrics },
  }
}

export function initPostHog(): void {
  if (
    typeof window === "undefined" ||
    !isPostHogEnabled ||
    hasInitializedPostHog
  ) {
    return
  }

  hasInitializedPostHog = true
  const documentPath = window.location.pathname

  posthog.init(posthogApiKey, {
    api_host: "https://app.posthog.com",
    capture_pageview: "history_change",
    capture_performance: {
      web_vitals: true,
      web_vitals_allowed_metrics: coreVitals,
      web_vitals_attribution: false,
    },
    before_send: (data) => filterPostHogEvent(data, documentPath),
    session_recording: {
      maskAllInputs: false,
    },
    loaded: (client) => {
      if (process.env.NODE_ENV === "development") {
        client.debug()
      }
    },
  })
}

export function capturePostHogEvent(
  name: string,
  properties?: PostHogEventProperties
): void {
  if (!isPostHogEnabled) {
    return
  }

  initPostHog()
  posthog.capture(name, properties)
}
