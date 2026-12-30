import { fileURLToPath } from "node:url"
import type { Page } from "@playwright/test"
import { build } from "esbuild"

import { expect, openPreview, test } from "./preview"

async function countRedraws(page: Page) {
  return page.locator("canvas").evaluate(async (canvas: HTMLCanvasElement) => {
    const ctx = canvas.getContext("2d")
    if (!ctx) throw new Error("No 2D context")
    const frame = () => new Promise(requestAnimationFrame)
    await frame()
    const clear = ctx.clearRect.bind(ctx)
    let count = 0
    ctx.clearRect = (...args) => {
      count++
      clear(...args)
    }
    await frame()
    await frame()
    ctx.clearRect = clear
    return count
  })
}

async function mountCloud(page: Page) {
  const fixture = new URL("./fixtures/icon-cloud.tsx", import.meta.url)
  const { outputFiles } = await build({
    entryPoints: [fileURLToPath(fixture)],
    bundle: true,
    write: false,
    alias: { process: "next/dist/compiled/process" },
    define: { "process.env.NODE_ENV": '"production"', __dirname: '"/"' },
  })
  await page.addScriptTag({ content: outputFiles[0].text })
  return page.getByRole("button", { name: /Animation/ })
}

for (const reducedMotion of ["no-preference", "reduce"] as const) {
  const action = reducedMotion === "reduce" ? "Play" : "Pause"
  test(`icon cloud preserves ${action} across Suspense`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion })
    const control = await mountCloud(page)
    const nextAction = action === "Play" ? "Pause Animation" : "Play Animation"
    await expect(control).toHaveAccessibleName(`${action} Animation`)
    await control.click()
    await expect(control).toHaveAccessibleName(nextAction)
    await page.getByRole("button", { name: "Suspend" }).click()
    await page.getByRole("button", { name: "Reveal" }).click()
    await expect(control).toHaveAccessibleName(nextAction)
    expect((await countRedraws(page)) > 0).toBe(action === "Play")
  })
}

test("icon cloud applies reduced motion enabled while Activity is hidden", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" })
  const control = await mountCloud(page)
  await expect(control).toHaveAccessibleName("Pause Animation")
  await page.getByRole("button", { name: "Hide" }).click()
  await expect(page.locator("canvas")).toBeHidden()
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.getByRole("button", { name: "Show" }).click()
  await expect(control).toHaveAccessibleName("Play Animation")
  await expect.poll(() => countRedraws(page)).toBe(0)
})

test("icon cloud preserves manual play after a live motion change and Activity reveal", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" })
  const control = await mountCloud(page)
  await expect(control).toHaveAccessibleName("Pause Animation")
  await page.emulateMedia({ reducedMotion: "reduce" })
  await expect(control).toHaveAccessibleName("Play Animation")
  await control.click()
  await expect(control).toHaveAccessibleName("Pause Animation")
  await page.getByRole("button", { name: "Hide" }).click()
  await page.getByRole("button", { name: "Show" }).click()
  await expect(control).toHaveAccessibleName("Pause Animation")
  await expect.poll(() => countRedraws(page)).toBeGreaterThan(0)
})

test("paused icon cloud stops drawing even if an image fails", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  let failedImage = false
  await page.route(
    "https://cdn.simpleicons.org/**",
    (route) => {
      failedImage = true
      return route.fulfill({
        headers: { "access-control-allow-origin": "*" },
        contentType: "image/svg+xml",
        body: "invalid SVG",
      })
    },
    { times: 1 }
  )
  await openPreview(page, "icon-cloud-demo")
  const play = page.getByRole("button", { name: "Play Animation" })
  await expect(play).toBeVisible()
  await expect
    .poll(() =>
      page.locator("canvas").evaluate((canvas: HTMLCanvasElement) =>
        canvas
          .getContext("2d")
          ?.getImageData(0, 0, canvas.width, canvas.height)
          .data.some((value) => value !== 0)
      )
    )
    .toBe(true)
  expect(failedImage).toBe(true)
  await expect.poll(() => countRedraws(page)).toBe(0)
  await play.click()
  expect(await countRedraws(page)).toBeGreaterThan(0)
})

test("icon cloud stops drawing offscreen and resumes in view", async ({
  page,
}) => {
  await openPreview(page, "icon-cloud-demo")
  const canvas = page.locator("canvas")
  expect(await countRedraws(page)).toBeGreaterThan(0)
  await canvas.evaluate((el) => (el.style.transform = "translateY(200vh)"))
  await expect(canvas).not.toBeInViewport()
  expect(await countRedraws(page)).toBe(0)
  await canvas.evaluate((el) => (el.style.transform = ""))
  expect(await countRedraws(page)).toBeGreaterThan(0)
})

test("icon cloud stops drawing in a hidden tab and resumes when visible", async ({
  page,
}) => {
  await openPreview(page, "icon-cloud-demo")
  const setHidden = (hidden: boolean) =>
    page.evaluate((value) => {
      Object.defineProperty(document, "hidden", { configurable: true, value })
      document.dispatchEvent(new Event("visibilitychange"))
    }, hidden)

  await setHidden(true)
  expect(await countRedraws(page)).toBe(0)
  await setHidden(false)
  expect(await countRedraws(page)).toBeGreaterThan(0)
})
