import { expect, openPreview, test } from "./preview"

test("glare hover stops the sweep when reduced motion is enabled", async ({
  page,
}) => {
  await openPreview(page, "glare-hover-demo")
  const card = page.locator('[style*="--gh-duration"]')
  const isSweeping = () =>
    card.evaluate((element) =>
      element
        .getAnimations({ subtree: true })
        .some(
          (animation) =>
            animation instanceof CSSTransition &&
            animation.transitionProperty.startsWith("background-position")
        )
    )

  await card.evaluate((element) =>
    element.style.setProperty("--gh-duration", "60s")
  )
  await card.hover()
  await expect.poll(isSweeping).toBe(true)

  await page.emulateMedia({ reducedMotion: "reduce" })
  await expect.poll(isSweeping).toBe(false)
  await expect(page.getByRole("button", { name: "Get started" })).toBeVisible()

  await page.mouse.move(0, 0)
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await card.hover()
  await expect.poll(isSweeping).toBe(true)
})
