import { expect, openPreview, test } from "./preview"

const gradient = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="288">
  <linearGradient id="sky">
    <stop stop-color="#bd8c78"/>
    <stop offset="1" stop-color="#7797c6"/>
  </linearGradient>
  <rect width="512" height="288" fill="url(#sky)"/>
</svg>`

for (const [demo, selector] of [
  ["video", "iframe"],
  ["image", "img"],
] as const) {
  test(`Backlight renders a smooth glow above the ${demo}`, async ({
    page,
  }) => {
    await page.route("**/*", (route) =>
      route.request().resourceType() === "image"
        ? route.fulfill({ contentType: "image/svg+xml", body: gradient })
        : route.fallback()
    )
    await openPreview(page, `backlight-${demo}-demo`)
    const media = page.locator(`[data-preview-stage] ${selector}`)
    await expect(media).toBeVisible()
    const box = await media.boundingBox()
    if (!box) throw new Error("Missing media bounds")

    // Only sample the halo. The media itself stays visible when the glow fails.
    const strip = await page.screenshot({
      clip: { x: box.x + 32, y: box.y - 8, width: box.width - 64, height: 1 },
    })
    const { change, maxStep } = await page.evaluate(async (png) => {
      const bytes = Uint8Array.from(atob(png), (char) => char.charCodeAt(0))
      const bitmap = await createImageBitmap(new Blob([bytes]))
      const ctx = new OffscreenCanvas(bitmap.width, 1).getContext("2d")
      if (!ctx) throw new Error("No 2D context")
      ctx.drawImage(bitmap, 0, 0)
      const { data } = ctx.getImageData(0, 0, bitmap.width, 1)
      let maxStep = 0
      for (let i = 4; i < data.length; i++) {
        maxStep = Math.max(maxStep, Math.abs(data[i] - data[i - 4]))
      }
      return { change: data[0] - data[data.length - 4], maxStep }
    }, strip.toString("base64"))
    expect(change).toBeGreaterThan(10)
    expect(maxStep).toBeLessThan(5)
  })
}
