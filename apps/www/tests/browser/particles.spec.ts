import { expect, openPreview, test } from "./preview"

test("particles-demo draws the requested 100 particles per frame", async ({
  page,
}) => {
  await openPreview(page, "particles-demo")
  const count = await page
    .locator("canvas")
    .evaluate((canvas: HTMLCanvasElement) => {
      const context = canvas.getContext("2d")
      if (!context) throw new Error("No 2D context")
      const arc = context.arc.bind(context)
      let circles = 0

      return new Promise<number>((resolve) => {
        context.arc = (...args) => {
          if (circles === 0) {
            queueMicrotask(() => {
              context.arc = arc
              resolve(circles)
            })
          }
          circles++
          arc(...args)
        }
      })
    })
  expect(count).toBe(100)
})

test("particles canvas resizes with its container", async ({ page }) => {
  await openPreview(page, "particles-demo")
  const canvas = page.locator("canvas")
  await canvas.locator("..").evaluate((container) => {
    container.style.width = "280px"
  })
  await expect(canvas).toHaveCSS("width", "280px")
})
