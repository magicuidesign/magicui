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
})
