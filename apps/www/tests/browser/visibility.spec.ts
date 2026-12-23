import { readFileSync } from "node:fs"
import path from "node:path"
import type { Page } from "@playwright/test"

import { examples } from "@/registry/registry-examples"
import { ui } from "@/registry/registry-ui"

import { expect, openPreview, test } from "./preview"

declare global {
  interface Window {
    /** How many observers wait for their element. */
    __waitingObservers: () => number
    /** Put every element on screen. */
    __showAll: () => void
  }
}

const registryDir = path.join(import.meta.dirname, "../../registry")
const items = new Map([...ui, ...examples].map((item) => [item.name, item]))

// These examples do not use the part of their component that waits.
const startsAtOnce = new Set([
  "android-demo",
  "android-demo-2",
  "hyper-text-demo",
  "iphone-demo",
  "iphone-demo-2",
])

function waitsForVisibility(name: string): boolean {
  const item = items.get(name.replace("@magicui/", ""))
  if (!item) return false
  return (
    (item.files ?? []).some((file) =>
      readFileSync(path.join(registryDir, file.path), "utf8").includes(
        "new IntersectionObserver"
      )
    ) || (item.registryDependencies ?? []).some(waitsForVisibility)
  )
}

/**
 * Keep each element off screen until the test calls __showAll. Then deliver
 * "off screen" and "on screen" in one callback, as a browser does when an
 * element moves fast. A component that reads only the first entry never starts.
 */
function controlObservers() {
  const pending: (() => void)[] = []
  let shown = false
  const Native = window.IntersectionObserver
  window.IntersectionObserver = class extends Native {
    constructor(
      callback: IntersectionObserverCallback,
      options?: IntersectionObserverInit
    ) {
      super((entries, observer) => {
        if (shown) {
          callback(entries, observer)
          return
        }
        const offScreen = entries.map((entry) => ({
          boundingClientRect: entry.boundingClientRect,
          intersectionRatio: 0,
          intersectionRect: new DOMRect(),
          isIntersecting: false,
          rootBounds: entry.rootBounds,
          target: entry.target,
          time: entry.time,
        }))
        callback(offScreen, observer)
        pending.push(() => callback([...offScreen, ...entries], observer))
      }, options)
    }
  }
  window.__waitingObservers = () => pending.length
  window.__showAll = () => {
    shown = true
    for (const deliver of pending) deliver()
  }
}

async function settledScreenshot(page: Page) {
  let last = await page.screenshot()
  await expect(async () => {
    const previous = last
    last = await page.screenshot()
    expect(last.equals(previous)).toBe(true)
  }).toPass({ intervals: [250], timeout: 30_000 })
  return last
}

for (const { name } of examples.filter(
  (item) => waitsForVisibility(item.name) && !startsAtOnce.has(item.name)
)) {
  test(`${name} starts when it comes on screen`, async ({ page }) => {
    await page.addInitScript(controlObservers)
    await openPreview(page, name)
    await expect
      .poll(() => page.evaluate(() => window.__waitingObservers()), {
        message: "nothing waits, so add this example to startsAtOnce",
        timeout: 10_000,
      })
      .toBeGreaterThan(0)
    const waiting = await settledScreenshot(page)

    await page.evaluate(() => window.__showAll())

    await expect(async () => {
      expect((await page.screenshot()).equals(waiting)).toBe(false)
    }, "the effect did not start").toPass({ timeout: 30_000 })
  })
}
