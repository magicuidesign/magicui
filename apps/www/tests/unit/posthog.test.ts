import assert from "node:assert/strict"
import { it } from "node:test"

import { filterPostHogEvent } from "@/lib/posthog"

const context = {
  token: "test",
  distinct_id: "anonymous",
  $device_id: "device",
  $is_identified: false,
  $session_id: "session",
  $window_id: "window",
  $process_person_profile: false,
  $host: "magicui.design",
  $device_type: "Desktop",
  $browser: "Chrome",
}
const capture = {
  uuid: "event-id",
  timestamp: new Date(0),
  $set_once: { $initial_referrer: "https://chatgpt.com/c/private" },
  $set: { email: "private@example.org" },
  properties: {
    ...context,
    $current_url: "https://magicui.design/docs?query=private#private",
    $referrer: "https://www.google.com/search?q=private",
    $session_entry_url: "https://magicui.design/blog?prompt=private",
    $session_entry_referrer: "https://chatgpt.com/c/private",
    $session_entry_utm_term: "private",
    $pathname: "/docs/components/file-tree",
    $referring_domain: "magicui.design",
    $session_entry_pathname: "/blog",
    $session_entry_referring_domain: "chatgpt.com",
  },
}

it("keeps only numeric Core Web Vitals on the original document path", () => {
  const metrics = {
    $web_vitals_LCP_value: 1250,
    $web_vitals_INP_value: 72,
    $web_vitals_CLS_value: 0,
  }
  const result = filterPostHogEvent(
    {
      ...capture,
      event: "$web_vitals",
      properties: {
        ...capture.properties,
        ...metrics,
        $web_vitals_FCP_value: 900,
        $web_vitals_LCP_event: { $current_url: "private", element: "private" },
      },
    },
    "/docs"
  )
  assert.deepEqual(result, {
    event: "$web_vitals",
    uuid: capture.uuid,
    timestamp: capture.timestamp,
    properties: { ...context, $pathname: "/docs", ...metrics },
  })
})

it("drops an empty measurement and rejects non-page paths", () => {
  const event = {
    ...capture,
    event: "$web_vitals",
    properties: {
      $web_vitals_INP_value: -1,
      $web_vitals_CLS_value: Number.NaN,
      $web_vitals_LCP_value: "private",
    },
  }
  assert.equal(filterPostHogEvent(event, "/"), null)
  const partial = filterPostHogEvent(
    { ...event, properties: { $web_vitals_LCP_value: 300 } },
    "/docs/private%40example.org"
  )
  assert.equal(partial?.properties.$web_vitals_LCP_value, 300)
  assert.equal(partial?.properties.$pathname, undefined)
})

it("keeps the SDK session entry separate from the command copy page", () => {
  const command = {
    command: "pnpm dlx shadcn@latest add @magicui/file-tree",
    pm: "pnpm",
  }
  const result = filterPostHogEvent(
    {
      ...capture,
      event: "copy_npm_command",
      properties: { ...capture.properties, ...command },
    },
    "/docs"
  )
  assert.deepEqual(result, {
    event: "copy_npm_command",
    uuid: capture.uuid,
    timestamp: capture.timestamp,
    properties: {
      ...context,
      ...command,
      $pathname: "/docs/components/file-tree",
      $referring_domain: "magicui.design",
      $session_entry_pathname: "/blog",
      $session_entry_referring_domain: "chatgpt.com",
    },
  })
})

it("keeps a delayed code copy on the pageview where it started", () => {
  for (const event of ["copy_source_code", "copy_usage_code"]) {
    const properties = {
      ...capture.properties,
      $pathname: "/docs/components/animated-beam",
      $current_url:
        "https://magicui.design/docs/components/animated-beam#usage",
      $pageview_id: "beam",
    }
    const result = filterPostHogEvent(
      {
        ...capture,
        event,
        properties: {
          ...properties,
          copy_pageview_id: "beam",
          $pageview_id: "marquee",
        },
      },
      "/docs"
    )
    assert.deepEqual(result?.properties, properties)
  }
})

it("keeps public example paths for vitals and install attribution", () => {
  const path = "/examples/infinite-logo-carousel"
  const copy = filterPostHogEvent(
    {
      ...capture,
      event: "copy_npm_command",
      properties: {
        ...capture.properties,
        $pathname: path,
        $session_entry_pathname: "/examples",
      },
    },
    "/examples"
  )
  assert.equal(copy?.properties.$pathname, path)
  assert.equal(copy?.properties.$session_entry_pathname, "/examples")
  const vitals = {
    ...capture,
    event: "$web_vitals",
    properties: { ...capture.properties, $web_vitals_LCP_value: 320 },
  }
  assert.equal(filterPostHogEvent(vitals, path)?.properties.$pathname, path)
  assert.equal(
    filterPostHogEvent(vitals, path + "?token=secret")?.properties.$pathname,
    undefined
  )
})

it("tags an exception with whether a translator rewrote the page", (t) => {
  const exception = {
    ...capture,
    event: "$exception",
    properties: { ...capture.properties, $exception_list: [{ type: "Error" }] },
  }
  const tagged = (translated: boolean) => ({
    ...exception,
    properties: { ...exception.properties, page_translated: translated },
  })
  // The server has no document.
  assert.deepEqual(filterPostHogEvent(exception, "/"), tagged(false))

  t.after(() => Reflect.deleteProperty(globalThis, "document"))
  const markers = [
    "html.translated-ltr",
    "html.translated-rtl",
    "[_msttexthash]",
    'body font[style*="vertical-align: inherit"]',
  ]
  for (const marker of [...markers, "none"]) {
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: {
        querySelector: (selector: string) =>
          selector.split(", ").includes(marker) ? {} : null,
      },
    })
    assert.deepEqual(
      filterPostHogEvent(exception, "/"),
      tagged(marker !== "none"),
      marker
    )
  }
})

it("leaves other captures unchanged", () => {
  const pageview = { ...capture, event: "$pageview" }
  assert.equal(filterPostHogEvent(pageview, "/"), pageview)
})
