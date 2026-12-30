import { expect, openPreview, test } from "./preview"

test("pixel image hides decorative tiles from screen readers", async ({
  page,
}) => {
  await openPreview(page, "pixel-image-demo")
  const stage = page.locator("[data-preview-stage]")
  await expect(stage.locator("img").first()).toBeVisible()
  await expect(stage.getByRole("img")).toHaveCount(0)
})
