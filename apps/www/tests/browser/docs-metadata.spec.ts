import { expect, test } from "./preview"

test.use({ javaScriptEnabled: false })

test("Bento Grid publishes search copy and links to components in its demo", async ({
  page,
}) => {
  await page.goto("/docs/components/bento-grid")
  await expect(page).toHaveTitle(
    "Bento Grid Layout with React and Tailwind CSS | Magic UI"
  )
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    /BentoGrid and BentoCard/
  )
  await expect(page.locator("h1")).toHaveText("Bento Grid")
  await expect(page.locator("#installation")).toBeAttached()

  const links = page.locator('nav[aria-labelledby="related-components"]')
  await expect(links.locator('a[href="/docs/components/marquee"]')).toHaveText(
    "Marquee"
  )
  await expect(
    links.locator('a[href="/docs/components/animated-beam"]')
  ).toHaveText("Animated Beam")
})

test("docs without custom search copy use the original title and description", async ({
  page,
}) => {
  await page.goto("/docs/components/pointer")
  await expect(page).toHaveTitle("Pointer | Magic UI")
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    "A component that displays a pointer when hovering over an element"
  )
  await expect(page.locator("#related-components")).toHaveCount(0)
})
