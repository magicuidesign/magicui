import { expect, openPreview, test } from "./preview"

test("typing animation exposes the typed words without the cursor to screen readers", async ({
  page,
}) => {
  await openPreview(page, "typing-animation-demo-3")
  const stage = page.locator("[data-preview-stage]")
  await expect(stage.getByText("|", { exact: true })).toBeVisible()
  await expect(stage).toMatchAriaSnapshot(`
    - text: /^Fast typing$/
  `)
})
