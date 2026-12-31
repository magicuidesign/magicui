import { expect, test } from "@playwright/test"

import { examplePages } from "@/lib/example-catalog"

import { test as browserTest } from "./preview"

test("examples are discoverable in the HTML and sitemap", async ({
  request,
}) => {
  const [home, index, sitemap] = await Promise.all(
    ["/", "/examples", "/sitemap.xml"].map(async (path) => {
      const response = await request.get(path)
      expect(response.status()).toBe(200)
      return response.text()
    })
  )
  expect(home).toContain('href="/examples"')
  expect(index).toContain(
    'rel="canonical" href="https://magicui.design/examples"'
  )
  const paths = examplePages.map(({ slug }) => `/examples/${slug}`)
  expect(new Set(paths).size).toBe(paths.length)
  const locations = Array.from(
    sitemap.matchAll(
      /<loc>https:\/\/magicui\.design(\/examples(?:\/[^<]+)?)<\/loc>/g
    ),
    (match) => match[1]
  )
  expect(locations.sort()).toEqual(["/examples", ...paths].sort())
  for (const path of paths) {
    expect(index).toContain(`href="${path}"`)
  }
  expect((await request.get("/examples/not-an-example")).status()).toBe(404)
})

for (const example of examplePages) {
  test(`${example.slug} has a canonical URL, source, and related links`, async ({
    request,
  }) => {
    const path = `/examples/${example.slug}`
    const response = await request.get(`${path}?utm_source=test`)
    expect(response.status()).toBe(200)
    const html = await response.text()
    expect(html.match(/<link[^>]+rel="canonical"[^>]*>/g)).toEqual([
      expect.stringContaining(`href="https://magicui.design${path}"`),
    ])
    expect(html).toContain(`<title>${example.title} | Magic UI</title>`)
    expect(html).toContain(
      `property="og:url" content="https://magicui.design${path}"`
    )
    expect(html.match(/<h1\b/g)).toHaveLength(1)
    expect(html).toContain(`components/ui/${example.demo}.tsx`)
    expect(html).toContain('href="/examples/')
    expect(html).toContain('href="/docs/components/')
    if ("choices" in example) {
      for (const [slug] of example.choices) {
        expect(html).toContain(`href="/docs/components/${slug}"`)
      }
    } else {
      expect(html).toContain("shadcn@latest add @magicui/")
    }
  })
}

browserTest(
  "the logo carousel has keyboard controls and copyable dependencies on mobile",
  async ({ page, context }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    await page.emulateMedia({ reducedMotion: "reduce" })
    await context.grantPermissions(["clipboard-read", "clipboard-write"])
    await page.goto("/examples/infinite-logo-carousel")
    const connect = page.getByRole("button", { name: "Connect Slack" })
    await connect.focus()
    await page.keyboard.press("Enter")
    await expect(
      page.getByRole("button", { name: "Connected" })
    ).toHaveAttribute("aria-pressed", "true")
    await page.getByRole("tab", { name: "Preview" }).focus()
    await page.keyboard.press("ArrowRight")
    const source = page.locator('[data-slot="code"]')
    await expect(source).toBeVisible()
    await source.getByRole("button", { name: "Copy" }).click()
    const clipboard = () => page.evaluate(() => navigator.clipboard.readText())
    await expect.poll(clipboard).toContain('from "@/components/ui/marquee"')
    const commands = page.getByRole("tabpanel")
    await expect(commands).toHaveText([
      "pnpm dlx shadcn@latest add @magicui/marquee",
      "pnpm add motion @tabler/icons-react",
    ])
    expect(
      await commands.evaluateAll((panels) =>
        panels.every((panel) => panel.scrollWidth <= panel.clientWidth)
      )
    ).toBe(true)
    await page.getByRole("button", { name: "Copy", exact: true }).last().click()
    await expect.poll(clipboard).toBe("pnpm add motion @tabler/icons-react")
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth)
    ).toBeLessThanOrEqual(375)
  }
)
