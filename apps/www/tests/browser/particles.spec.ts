import { expect, openPreview, test } from "./preview"

test("particles-demo draws the requested 100 particles per frame", async ({
  page,
}) => {
  await openPreview(page, "particles-demo")
  const count = await page
    .locator("canvas")
    .evaluate((canvas: HTMLCanvasElement) => {
      const context = canvas.getContext("2d")!
      const arc = context.arc.bind(context)
      let circles = 0

      return new Promise<number>((resolve) => {
        context.arc = (...args) => {
          // Read the count after the frame finishes drawing.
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
