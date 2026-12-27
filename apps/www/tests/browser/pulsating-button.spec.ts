import { expect, openPreview, test } from "./preview"

for (const [demo, animation] of [
  ["pulsating-button-demo", "pulse"],
  ["pulsating-button-demo-2", "pulse-ripple"],
] as const) {
  test(`${animation} follows the reduced motion setting`, async ({ page }) => {
    await openPreview(page, demo)
    const button = page.getByRole("button", { name: "Join Affiliate Program" })
    const wave = button.locator('span[aria-hidden="true"]')
    await expect(wave).toHaveCSS("animation-name", animation)

    await page.emulateMedia({ reducedMotion: "reduce" })
    await expect(wave).toHaveCSS("animation-name", "none")
    await expect(button).toBeVisible()

    await page.emulateMedia({ reducedMotion: "no-preference" })
    await expect(wave).toHaveCSS("animation-name", animation)
  })

  test(`${animation} hides shadows after a CSS-only upgrade`, async ({
    page,
  }) => {
    await openPreview(page, demo)
    const wave = page
      .getByRole("button", { name: "Join Affiliate Program" })
      .locator('span[aria-hidden="true"]')
    await wave.evaluate((element, name) => {
      element.style.animation = `${name} 2s linear -0.5s infinite paused`
    }, animation)
    await expect(wave).not.toHaveCSS("box-shadow", "none")
    await page.emulateMedia({ reducedMotion: "reduce" })
    await expect(wave).toHaveCSS("box-shadow", "none")
  })
}
