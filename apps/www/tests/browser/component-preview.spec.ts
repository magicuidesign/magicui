import { expect, test } from "./preview"

test("the Dither Patterns code panel fits the viewport and scrolls to the end", async ({
  page,
}) => {
  await page.goto("/docs/components/dither")
  const patterns = page.locator("#patterns + div")
  await patterns.getByRole("tab", { name: "Code" }).click()
  const figure = patterns.locator("figure")
  await expect(figure).toBeVisible()
  const bounds = await figure.evaluate((element) => {
    const pre = element.querySelector("pre")
    const code = pre?.querySelector("code")
    if (!pre || !code) throw new Error("Missing example code")
    pre.scrollTop = pre.scrollHeight
    pre.scrollLeft = pre.scrollWidth
    const panel = element.getBoundingClientRect()
    const source = code.getBoundingClientRect()
    return {
      height: panel.height,
      viewport: window.innerHeight,
      bottom: source.bottom - panel.bottom,
      right: source.right - panel.right,
    }
  })
  expect(bounds.height).toBeLessThan(bounds.viewport)
  expect(bounds.bottom).toBeLessThanOrEqual(0)
  expect(bounds.right).toBeLessThanOrEqual(0)
})
