import { expect, openPreview, test } from "./preview"

test("the layout picker hydrates and accepts arrow keys with reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await openPreview(page, "border-beam-layout-picker")

  const grid = page.getByRole("radio", { name: "Grid" })
  const board = page.getByRole("radio", { name: "Board" })
  await expect(grid).toBeChecked()
  await grid.press("ArrowRight")
  await expect(board).toBeFocused()
  await expect(board).toBeChecked()
  await expect(grid).not.toBeChecked()

  const frame = page.locator("[data-slot=selection]")
  for (const name of ["List", "Grid", "Board"]) {
    await page.getByRole("radio", { name }).click()
    const card = page.locator("label", { hasText: name })
    await expect
      .poll(async () => {
        const [a, b] = [await frame.boundingBox(), await card.boundingBox()]
        return a && b ? Math.abs(a.x - b.x) + Math.abs(a.width - b.width) : NaN
      })
      .toBeLessThan(1)
  }

  // Reduced motion: the beam does not run, and a pressed card does not shrink.
  await expect(frame.locator("*")).toHaveCount(0)
  const list = page.locator("label", { hasText: "List" })
  await list.hover()
  await page.mouse.down()
  await expect(list.locator("span").first()).toHaveCSS("scale", "none")
  await page.mouse.up()
})
