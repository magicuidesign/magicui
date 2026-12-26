import assert from "node:assert/strict"
import { it } from "node:test"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { ProgressiveBlur } from "@/registry/magicui/progressive-blur"

it("renders without blur when the levels are empty", () => {
  const html = renderToStaticMarkup(
    createElement(ProgressiveBlur, { blurLevels: [] })
  )
  assert.doesNotMatch(html, /backdrop-filter/)
})

it("renders a single blur level once", () => {
  const html = renderToStaticMarkup(
    createElement(ProgressiveBlur, { blurLevels: [6] })
  )
  assert.deepEqual(html.match(/(?<!-)backdrop-filter:blur\([^)]+\)/g), [
    "backdrop-filter:blur(6px)",
  ])
})
