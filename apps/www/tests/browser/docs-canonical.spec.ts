import { expect, test } from "@playwright/test"

for (const path of ["/docs", "/docs/components/animated-beam"]) {
  test(`${path} declares its canonical URL in the HTML`, async ({
    request,
  }) => {
    const response = await request.get(`${path}?utm_source=test`)
    expect(response.status()).toBe(200)
    const html = await response.text()
    expect(html.match(/<link[^>]+rel="canonical"[^>]*>/g)).toEqual([
      expect.stringContaining(`href="https://magicui.design${path}"`),
    ])
  })
}
