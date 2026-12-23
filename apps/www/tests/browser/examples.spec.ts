import {
  countVisiblePixels,
  exampleNames,
  expect,
  openPreview,
  test,
} from "./preview"

// Reduced motion shares the dark run, so it costs no extra page loads.
const variants = [
  { theme: "light", reducedMotion: "no-preference" },
  { theme: "dark", reducedMotion: "reduce" },
] as const

for (const { theme, reducedMotion } of variants) {
  test.describe(`${theme}, reduced motion: ${reducedMotion}`, () => {
    test.use({ contextOptions: { reducedMotion } })

    for (const name of exampleNames) {
      test(`${name} renders`, async ({ page }) => {
        await openPreview(page, name, theme)
        // The browser can refuse a screenshot while a WebGL frame starts.
        // toPass tries again, but expect.poll does not.
        await expect(async () => {
          const visible = await countVisiblePixels(page)
          expect(visible, "the preview is blank").toBeGreaterThan(100)
        }).toPass({ timeout: 30_000 })
      })
    }
  })
}
