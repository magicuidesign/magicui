import { expect, openPreview, test } from "./preview"

test("flickering-grid stays visible and still with reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await openPreview(page, "flickering-grid-demo")
  const canvas = page.locator("canvas")
  await expect(canvas).toBeVisible()
  await expect
    .poll(() =>
      canvas.evaluate((element: HTMLCanvasElement) => {
        const ctx = element.getContext("2d")
        return ctx?.getImageData(0, 0, 100, 100).data.some((value) => value > 0)
      })
    )
    .toBe(true)

  const gridChanges = () =>
    canvas.evaluate(async (element: HTMLCanvasElement) => {
      const frame = () => new Promise(requestAnimationFrame)
      await frame()
      const before = element.toDataURL()
      await frame()
      await frame()
      return element.toDataURL() !== before
    })

  expect(await gridChanges()).toBe(false)
  await page.emulateMedia({ reducedMotion: "no-preference" })
  expect(await gridChanges()).toBe(true)
  await page.emulateMedia({ reducedMotion: "reduce" })
  expect(await gridChanges()).toBe(false)
})
