import { expect, openPreview, test } from "./preview"

test("blur-fade keeps the second line blurred until its fade starts", async ({
  page,
}) => {
  await openPreview(page, "blur-fade-text-demo")
  await page.evaluate(() => window.__previewRemount?.())

  const frames = await page.waitForFunction(
    () => {
      const line = document.querySelector("#header > div:last-child")
      if (!line) return null
      const animations = line.getAnimations()
      if (!animations.length) return null

      // Seek on either side of the second line's 540 ms delay.
      return [400, 650].map((time) => {
        for (const animation of animations) {
          animation.pause()
          animation.currentTime = time
        }
        const { opacity, filter } = getComputedStyle(line)
        return { opacity: Number(opacity), filter }
      })
    },
    undefined,
    { polling: 16 }
  )

  const [before, during] = (await frames.jsonValue()) ?? []
  expect(before).toEqual({ opacity: 0, filter: "blur(6px)" })
  expect(during.opacity).toBeGreaterThan(0)
  expect(during.opacity).toBeLessThan(1)
  expect(during.filter).not.toBe("blur(6px)")
  expect(during.filter).not.toBe("blur(0px)")
})
