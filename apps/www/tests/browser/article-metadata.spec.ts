import { expect, test } from "./preview"

for (const [path, type, date] of [
  ["/docs/components/animated-beam", "TechArticle", "2024-02-11"],
  ["/blog/animated-landing-page", "BlogPosting", "2024-08-13"],
]) {
  test(`${path} publishes an ISO date and a working publisher logo`, async ({
    page,
    request,
  }) => {
    await page.goto(path)
    const scripts = await page
      .locator('script[type="application/ld+json"]')
      .allTextContents()
    const article = scripts
      .map((text) => JSON.parse(text))
      .find((data) => data["@type"] === type)
    expect(article.datePublished).toBe(date)
    const logo = new URL(article.publisher.logo.url)
    const response = await request.get(logo.pathname)
    expect(response.ok()).toBe(true)
    expect(response.headers()["content-type"]).toMatch(/^image\//)
  })
}
