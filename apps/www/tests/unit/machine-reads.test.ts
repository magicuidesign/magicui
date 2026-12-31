import assert from "node:assert/strict"
import { it } from "node:test"

import { normalizeSearchQuery } from "@/lib/events"
import {
  buildCapture,
  classifyClient,
  matchMachineRead,
} from "@/lib/machine-reads"

const request = {
  pathname: "/r/marquee.json",
  host: "magicui.design",
  userAgent: "shadcn/3.5.0",
  ip: "203.0.113.7",
  country: "CA",
}
const read = { event: "registry_item_fetched", name: "marquee" } as const

it("names the registry and Markdown files that tools fetch", () => {
  const reads = {
    "/r/marquee.json": { event: "registry_item_fetched", name: "marquee" },
    "/registry.json": { event: "registry_item_fetched", name: "registry" },
    "/llms.txt": { event: "llm_doc_fetched", doc: "llms.txt" },
    "/llms-full.txt": { event: "llm_doc_fetched", doc: "llms-full.txt" },
    "/docs/components/marquee.md": {
      event: "llm_doc_fetched",
      doc: "docs/components/marquee",
    },
  }

  for (const [pathname, expected] of Object.entries(reads)) {
    assert.deepEqual(matchMachineRead("GET", pathname), expected)
  }
})

it("ignores pages for people and requests that read no content", () => {
  for (const pathname of ["/", "/docs/components/marquee", "/r/marquee"]) {
    assert.equal(matchMachineRead("GET", pathname), null)
  }
  assert.equal(matchMachineRead("HEAD", "/r/marquee.json"), null)
})

it("groups user agents by the tool that sent the request", () => {
  const clients = {
    "shadcn/3.5.0": "shadcn",
    "Mozilla/5.0 AppleWebKit/537.36; compatible; ChatGPT-User/1.0": "chatgpt",
    "Mozilla/5.0 (compatible; ClaudeBot/1.0)": "claude",
    "Mozilla/5.0 (compatible; Googlebot/2.1)": "google",
    "Mozilla/5.0 (compatible; AhrefsBot/7.0)": "crawler",
    "Mozilla/5.0 (Windows NT 10.0) Chrome/140.0 Safari/537.36": "browser",
    node: "node",
    "curl/8.5.0": "curl",
    "something-new/1.0": "other",
  }

  for (const [userAgent, expected] of Object.entries(clients)) {
    assert.equal(classifyClient(userAgent), expected)
  }
  assert.equal(classifyClient(null), "unknown")
})

it("counts one caller once a day and does not send the IP address", async () => {
  const morning = new Date("2026-12-30T08:00:00Z")
  const first = await buildCapture(read, request, "key", morning)
  const again = await buildCapture(
    { event: "registry_item_fetched", name: "globe" },
    request,
    "key",
    new Date("2026-12-30T21:00:00Z")
  )
  const nextDay = await buildCapture(
    read,
    request,
    "key",
    new Date("2026-12-31T08:00:00Z")
  )
  const otherCaller = await buildCapture(
    read,
    { ...request, ip: "203.0.113.8" },
    "key",
    morning
  )

  assert.equal(first.distinct_id, again.distinct_id)
  assert.notEqual(first.distinct_id, nextDay.distinct_id)
  assert.notEqual(first.distinct_id, otherCaller.distinct_id)
  assert.equal(JSON.stringify(first).includes(request.ip), false)
})

it("sends the item, the client and the country without a person profile", async () => {
  const capture = await buildCapture(
    read,
    request,
    "key",
    new Date("2026-12-30T08:00:00Z")
  )

  assert.equal(capture.event, "registry_item_fetched")
  assert.equal(capture.timestamp, "2026-12-30T08:00:00.000Z")
  assert.deepEqual(capture.properties, {
    name: "marquee",
    client: "shadcn",
    user_agent: "shadcn/3.5.0",
    country: "CA",
    $host: "magicui.design",
    $pathname: "/r/marquee.json",
    $process_person_profile: false,
    $geoip_disable: true,
  })
})

it("makes search text comparable before it is reported", () => {
  assert.equal(normalizeSearchQuery("  Bento   GRID "), "bento grid")
  assert.equal(normalizeSearchQuery("a".repeat(150)).length, 100)
})
