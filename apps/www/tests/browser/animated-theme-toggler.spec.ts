import { expect, test } from "./preview"

test("the next-themes example hydrates with a saved dark theme", async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem("theme", "dark"))
  const scripts = Promise.withResolvers<void>()
  await page.route("**/_next/static/**/*.js*", async (route) => {
    await scripts.promise
    await route.continue()
  })
  await page.goto("/docs/components/animated-theme-toggler", {
    waitUntil: "commit",
  })

  const toggle = page
    .locator('[data-slot="preview"]')
    .filter({
      has: page.locator(
        'a[href$="/animated-theme-toggler-next-themes-demo.json"]'
      ),
    })
    .getByRole("button", { name: "Toggle dark mode" })
  await expect(toggle).toHaveAttribute("aria-pressed", "false")
  scripts.resolve()
  await expect(toggle).toHaveAttribute("aria-pressed", "true")
  await toggle.click()
  await expect(toggle).toHaveAttribute("aria-pressed", "false")
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem("theme")))
    .toBe("light")
})
