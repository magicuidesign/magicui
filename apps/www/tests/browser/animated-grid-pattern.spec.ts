import { expect, openPreview, test } from "./preview"

test("animated grid stops and resumes when reduced motion changes", async ({
  page,
}) => {
  await openPreview(page, "animated-grid-pattern-demo")
  const grid = page.locator("[data-preview-stage] svg").first()
  const squares = grid.locator("svg rect")
  await expect(squares.first()).not.toHaveCSS("opacity", "0")

  await page.emulateMedia({ reducedMotion: "reduce" })
  await expect(squares).toHaveCount(0)
  await expect(grid.locator(":scope > rect")).toBeVisible()

  await page.emulateMedia({ reducedMotion: "no-preference" })
  await expect(squares.first()).not.toHaveCSS("opacity", "0")
})
