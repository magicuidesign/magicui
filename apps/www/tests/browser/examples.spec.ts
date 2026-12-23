import {
  countVisiblePixels,
  exampleNames,
  expect,
  openPreview,
  test,
} from "./preview"

for (const name of exampleNames) {
  test(`${name} renders`, async ({ page }) => {
    await openPreview(page, name)
    // The browser can refuse a screenshot while a WebGL frame starts.
    // toPass tries again, but expect.poll does not.
    await expect(async () => {
      const visible = await countVisiblePixels(page)
      expect(visible, "the preview is blank").toBeGreaterThan(100)
    }).toPass({ timeout: 30_000 })
  })
}
