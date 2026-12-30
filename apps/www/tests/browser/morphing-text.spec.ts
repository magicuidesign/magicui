import { expect, openPreview, test } from "./preview"

test("morphing text advances independently of the system clock", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date())
  await openPreview(page, "morphing-text-demo")
  const first = page.locator("[data-preview-stage] span").first()
  await expect(first).toHaveText("Hello")
  // One word takes two seconds, and longer when the runner is busy.
  await expect(first).toHaveText("Morphing", { timeout: 30_000 })
})
