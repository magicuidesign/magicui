import { expect, openPreview, test } from "./preview"

test.use({ hasTouch: true })

test("Pointer ignores taps and still follows the mouse on a touchscreen", async ({
  page,
}) => {
  await openPreview(page, "pointer-demo-1")
  const target = page.getByRole("heading", { name: "Emoji Pointer" })
  const cursor = page.getByText("👆", { exact: true })

  await target.tap()
  // Let the browser dispatch compatibility mouse events after the tap.
  await page.evaluate(() => new Promise(requestAnimationFrame))
  await expect(cursor).toHaveCount(0)

  await target.hover()
  await expect(cursor).toBeVisible()
  await page.mouse.move(0, 0)
  await expect(cursor).toBeHidden()
})
