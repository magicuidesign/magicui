import { expect, openPreview, test } from "./preview"

test("Text 3D Flip exposes the sentence once to screen readers", async ({
  page,
}) => {
  await openPreview(page, "text-3d-flip-demo")
  await expect(page.locator("[data-preview-stage]")).toMatchAriaSnapshot(`
    - paragraph: /^Stay hungry, stay foolish$/
  `)
})
