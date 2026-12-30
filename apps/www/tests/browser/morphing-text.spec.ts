import { expect, openPreview, test } from "./preview"

test("morphing text advances independently of the system clock", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date())
  await openPreview(page, "morphing-text-demo")
  const first = page.locator("[data-preview-stage] span").first()
  await expect(first).toHaveText("Hello")
  await expect(first).toHaveText("Morphing")
})
