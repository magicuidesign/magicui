import { expect, test } from "./preview"

const origin = "https://magicui.design"

test("robots allows Next assets and keeps API routes blocked", async ({
  request,
}) => {
  const response = await request.get("/robots.txt")
  expect(response.status()).toBe(200)
  const rules = await response.text()
  expect(rules).toContain("User-Agent: *")
  expect(rules).toContain("Allow: /")
  expect(rules).toContain("Disallow: /api/")
  expect(rules).not.toContain("Disallow: /_next")
})

test("sitemap lists public pages without unverified modification dates", async ({
  request,
}) => {
  const response = await request.get("/sitemap.xml")
  expect(response.status()).toBe(200)
  const xml = await response.text()
  for (const path of [
    "",
    "/docs/components/animated-beam",
    "/blog/animated-landing-page",
    "/showcase/million",
  ]) {
    expect(xml).toContain(`<loc>${origin}${path}</loc>`)
  }
  expect(xml).not.toContain("<lastmod>")
})

for (const path of [
  "/",
  "/blog",
  "/blog/animated-landing-page",
  "/showcase",
  "/showcase/million",
]) {
  test(`${path} canonical excludes tracking parameters`, async ({
    request,
  }) => {
    const response = await request.get(`${path}?utm_source=test`)
    expect(response.status()).toBe(200)
    const html = await response.text()
    const canonical = path === "/" ? origin : `${origin}${path}`
    expect(html.match(/<link[^>]+rel="canonical"[^>]*>/g)).toEqual([
      expect.stringContaining(`href="${canonical}"`),
    ])
  })
}

for (const [path, heading, title] of [
  [
    "/",
    "UI library for Design Engineers",
    "Magic UI | Animated React Components for Tailwind CSS",
  ],
  ["/showcase", "Showcase", "Showcase | Websites Built with Magic UI"],
  ["/showcase/million", "million.dev", "million.dev | Magic UI Showcase"],
]) {
  test(`${path} has a visible page heading and a descriptive title`, async ({
    page,
  }) => {
    await page.goto(path)
    const h1 = page.getByRole("heading", { level: 1 })
    await expect(h1).toBeVisible()
    await expect(h1).toHaveText(heading)
    await expect(page).toHaveTitle(title)
  })
}
