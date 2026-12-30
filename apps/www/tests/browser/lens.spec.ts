import { expect, openPreview, test } from "./preview"

test("zooming keeps only the original image accessible and clickable", async ({
  page,
}) => {
  await openPreview(page, "lens-demo")
  const lens = page.getByRole("region", { name: "Zoom Area" })
  await page.keyboard.press("Tab")
  await expect(lens).not.toBeFocused()
  await lens.hover()
  await expect(lens.locator("img")).toHaveCount(2)
  const image = lens.getByRole("img")
  await expect(image).toHaveCount(1)
  await image.click()
  await page.keyboard.press("Escape")
  await expect(lens.locator("img")).toHaveCount(1)
})
