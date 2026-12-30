import assert from "node:assert/strict"
import { it } from "node:test"
import { cloneElement, createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { AnimatedGradientText } from "@/registry/magicui/animated-gradient-text"
import { AnimatedShinyText } from "@/registry/magicui/animated-shiny-text"
import { DockIcon } from "@/registry/magicui/dock"
import { LineShadowText } from "@/registry/magicui/line-shadow-text"
import { NeonGradientCard } from "@/registry/magicui/neon-gradient-card"
import { PulsatingButton } from "@/registry/magicui/pulsating-button"
import { ShimmerButton } from "@/registry/magicui/shimmer-button"

const style = { margin: 4 }
const rootStyle = /^<[^>]*? style="([^"]+)"/

const cases = [
  [
    "AnimatedGradientText",
    createElement(AnimatedGradientText, { style, speed: 2 }),
    ["--bg-size:600%"],
  ],
  [
    "AnimatedShinyText",
    createElement(AnimatedShinyText, { style, shimmerWidth: 80 }),
    ["--shiny-width:80px"],
  ],
  [
    "DockIcon",
    createElement(DockIcon, { style: { ...style, padding: 2 }, size: 50 }),
    ["width:50px", "height:50px", "padding:2px"],
  ],
  [
    "LineShadowText",
    cloneElement(createElement(LineShadowText, null, "Text"), { style }),
    ["--shadow-color:black"],
  ],
  [
    "NeonGradientCard",
    createElement(NeonGradientCard, { style, borderSize: 3 }),
    ["--border-size:3px"],
  ],
  [
    "PulsatingButton",
    createElement(PulsatingButton, {
      style,
      duration: "3s",
      pulseColor: "red",
    }),
    ["--duration:3s", "--pulse-color:red"],
  ],
  [
    "ShimmerButton",
    createElement(ShimmerButton, { style, shimmerDuration: "5s" }),
    ["--speed:5s"],
  ],
] as const

for (const [name, element, expected] of cases) {
  it(`${name} merges inline styles with its own styles`, () => {
    const html = renderToStaticMarkup(element)
    const declarations = rootStyle.exec(html)?.at(1)?.split(";")
    assert.ok(declarations)
    for (const declaration of ["margin:4px", ...expected]) {
      assert.ok(declarations.includes(declaration), `Missing ${declaration}`)
    }
  })
}
