import { countVisiblePixels, expect, openPreview, test } from "./preview"

test("Video Text stays visible before a video frame loads", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.route("**/*.webm", (route) => route.fulfill({ status: 204 }))
  await openPreview(page, "video-text-demo")
  const video = page.locator("video")

  await expect(video).toHaveJSProperty("readyState", 0)
  await expect(video).toHaveJSProperty("paused", true)
  await expect.poll(() => countVisiblePixels(page)).toBeGreaterThan(100)
})

test("Video Text keeps a still frame when motion is reduced", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await openPreview(page, "video-text-demo")
  const video = page.locator("video")
  await expect.poll(() => countVisiblePixels(page)).toBeGreaterThan(100)
  await expect(video).toHaveJSProperty("paused", true)

  await page.emulateMedia({ reducedMotion: "no-preference" })
  await expect(video).toHaveJSProperty("paused", false)
  await page.emulateMedia({ reducedMotion: "reduce" })
  await expect(video).toHaveJSProperty("paused", true)
})

test("Video Text pauses off screen and resumes in view", async ({ page }) => {
  await openPreview(page, "video-text-demo")
  const video = page.locator("video")
  await expect(video).toHaveJSProperty("paused", false)
  await video.evaluate(
    (element) => (element.style.transform = "translateY(100vh)")
  )
  await expect(video).toHaveJSProperty("paused", true)
  await video.evaluate((element) => (element.style.transform = ""))
  await expect(video).toHaveJSProperty("paused", false)
})
