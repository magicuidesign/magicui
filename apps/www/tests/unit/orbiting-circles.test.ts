import assert from "node:assert/strict"
import { it } from "node:test"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { OrbitingCircles } from "@/registry/magicui/orbiting-circles"

it("keeps each icon on its orbit when a caller sets an inline style", () => {
  const html = renderToStaticMarkup(
    createElement(
      OrbitingCircles,
      { radius: 80, iconSize: 24, speed: 2, style: { color: "red" } },
      "A",
      "B"
    )
  )
  const styles = Array.from(html.matchAll(/style="([^"]+)"/g), (match) =>
    match[1].split(";")
  )
  assert.equal(styles.length, 2)
  for (const [index, style] of styles.entries()) {
    assert.ok(style.includes("color:red"))
    assert.ok(style.includes("--radius:80"))
    assert.ok(style.includes("--icon-size:24px"))
    assert.ok(style.includes("--duration:10"))
    assert.ok(style.includes(`--angle:${index * 180}`))
  }
})
