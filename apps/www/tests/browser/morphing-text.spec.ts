import { fileURLToPath } from "node:url"
import { build } from "esbuild"

import { expect, openPreview, test } from "./preview"

test("morphing text advances with inline texts when its parent renders every frame", async ({
  page,
}) => {
  const fixture = new URL("./fixtures/morphing-text.tsx", import.meta.url)
  const { outputFiles } = await build({
    entryPoints: [fileURLToPath(fixture)],
    bundle: true,
    write: false,
    alias: { process: "next/dist/compiled/process" },
    define: { "process.env.NODE_ENV": '"production"', __dirname: '"/"' },
  })
  await page.addScriptTag({ content: outputFiles[0].text })
  const first = page.locator("span").first()
  await expect(first).toHaveText("Hello")
  await expect(page.locator("output")).not.toHaveText("0")
  await expect(first).toHaveText("Morphing", { timeout: 30_000 })
})

test("morphing text advances independently of the system clock", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date())
  await openPreview(page, "morphing-text-demo")
  const first = page.locator("[data-preview-stage] span").first()
  await expect(first).toHaveText("Hello")
  // One word takes two seconds, and longer when the runner is busy.
  await expect(first).toHaveText("Morphing", { timeout: 30_000 })
})

test("morphing text advances while only the wrapped line is visible", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 600 })
  await openPreview(page, "morphing-text-demo")
  // Fit "Hello" on one line and wrap "Morphing" onto a second line.
  await page.addStyleTag({
    content: `[data-preview-stage] div:has(> span) {
      position: fixed;
      top: -44px;
      font: 40px/1 monospace;
      width: 6ch;
      overflow-wrap: anywhere;
    }`,
  })
  const layers = page.locator("[data-preview-stage] span")
  await expect(layers.first()).not.toBeInViewport()
  await expect(layers.last()).toBeInViewport()
  await expect(layers.first()).toHaveText("Morphing", { timeout: 30_000 })
})

test("morphing text pauses off screen and resumes in view", async ({
  page,
}) => {
  await openPreview(page, "morphing-text-demo")
  const stage = page.locator("[data-preview-stage]")
  const first = stage.locator("span").first()
  await expect(first).toBeInViewport()

  await stage.evaluate((element) => (element.style.marginTop = "200vh"))
  await expect(first).not.toBeInViewport()
  const [before, after] = await first.evaluate(async (element) => {
    await new Promise(requestAnimationFrame)
    const opacity = element.style.opacity
    for (let i = 0; i < 4; i++) await new Promise(requestAnimationFrame)
    return [opacity, element.style.opacity]
  })
  expect(after).toBe(before)

  await stage.evaluate((element) => (element.style.marginTop = ""))
  await expect(first).toBeInViewport()
  await expect(first).toHaveText("Morphing", { timeout: 30_000 })
})
