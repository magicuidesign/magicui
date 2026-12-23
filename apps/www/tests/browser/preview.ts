import path from "node:path"
import { test as base, expect, type Page } from "@playwright/test"

import { examples } from "@/registry/registry-examples"

export const exampleNames = examples.map((item) => item.name)

const image = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><rect width="800" height="600" fill="#c2410c"/><circle cx="400" cy="300" r="200" fill="#0369a1"/></svg>`
const video = path.join(import.meta.dirname, "fixtures/video.webm")

/** Answer every request to another host here, so no test needs the network. */
async function stubExternalRequests(page: Page, origin: string) {
  await page.route(
    (url) =>
      url.protocol.startsWith("http") &&
      (url.origin !== origin ||
        // The server would download these images from another host.
        (url.pathname === "/_next/image" &&
          /^https?:/.test(url.searchParams.get("url") ?? ""))),
    (route) => {
      const headers = { "access-control-allow-origin": "*" }
      switch (route.request().resourceType()) {
        case "image":
          return route.fulfill({
            headers,
            contentType: "image/svg+xml",
            body: image,
          })
        case "media":
          return route.fulfill({
            headers,
            contentType: "video/webm",
            path: video,
          })
        case "fetch":
        case "xhr":
          return route.fulfill({ headers, json: {} })
        case "script":
          return route.fulfill({
            headers,
            contentType: "text/javascript",
            body: "",
          })
        case "document":
          return route.fulfill({
            headers,
            contentType: "text/html",
            body: "<!doctype html><title>Stub</title><body bgcolor=teal>",
          })
        default:
          return route.fulfill({ headers, body: "" })
      }
    }
  )
}

/**
 * Run at most four frames a second. At full speed, an example can queue WebGL
 * frames faster than the software renderer draws them, and the screenshot waits
 * behind that queue.
 */
function limitFrameRate() {
  const requestFrame = window.requestAnimationFrame.bind(window)
  const waiting = new Set<number>()
  window.requestAnimationFrame = (callback) => {
    const id = window.setTimeout(() => {
      requestFrame((time) => {
        if (waiting.delete(id)) callback(time)
      })
    }, 250)
    waiting.add(id)
    return id
  }
  window.cancelAnimationFrame = (id) => {
    waiting.delete(id)
  }
}

/** Every test fails on an uncaught error or a console error in the page. */
export const test = base.extend<{ failOnPageErrors: void }>({
  failOnPageErrors: [
    async ({ page, baseURL }, use) => {
      const problems: string[] = []
      page.on("pageerror", (error) => problems.push(`uncaught: ${error}`))
      page.on("console", (message) => {
        if (message.type() === "error") {
          problems.push(`console: ${message.text()} ${message.location().url}`)
        }
      })
      await stubExternalRequests(page, baseURL ?? "")
      await page.addInitScript(limitFrameRate)
      await use()
      expect(problems).toEqual([])
    },
    { auto: true },
  ],
})

export async function openPreview(page: Page, name: string, theme = "light") {
  const response = await page.goto(`/preview/${name}?raw=1&theme=${theme}`)
  expect(response?.status()).toBe(200)
  // PreviewStage sets this hook in an effect, so React is running after this.
  await expect
    .poll(() => page.evaluate(() => window.__previewMount !== undefined), {
      message: "React did not start",
      timeout: 30_000,
    })
    .toBe(true)
}

/** Count the pixels that differ from the top left pixel of the viewport. */
export async function countVisiblePixels(page: Page) {
  const png = (await page.screenshot()).toString("base64")
  return page.evaluate(async (data) => {
    const bytes = Uint8Array.from(atob(data), (char) => char.charCodeAt(0))
    const bitmap = await createImageBitmap(new Blob([bytes]))
    const context = new OffscreenCanvas(bitmap.width, bitmap.height).getContext(
      "2d"
    )
    if (!context) throw new Error("No 2D context")
    context.drawImage(bitmap, 0, 0)
    const { data: rgba } = context.getImageData(
      0,
      0,
      bitmap.width,
      bitmap.height
    )
    let count = 0
    for (let i = 0; i < rgba.length; i += 4) {
      const difference =
        Math.abs(rgba[i] - rgba[0]) +
        Math.abs(rgba[i + 1] - rgba[1]) +
        Math.abs(rgba[i + 2] - rgba[2])
      if (difference > 8) count += 1
    }
    return count
  }, png)
}

export { expect }
