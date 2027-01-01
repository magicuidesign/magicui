import assert from "node:assert/strict"
import { it } from "node:test"
import { createElement, type ComponentProps } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { TextAnimate } from "@/registry/magicui/text-animate"

function characters(text: string) {
  const props = { by: "character", accessible: false } as const
  const html = renderToStaticMarkup(
    createElement(
      TextAnimate,
      props as ComponentProps<typeof TextAnimate>,
      text
    )
  )
  return [...html.matchAll(/<span[^>]*>([^<]+)<\/span>/g)].map(
    (match) => match[1]
  )
}

it("splits Latin text into single letters", () => {
  assert.deepEqual(characters("Magic"), ["M", "a", "g", "i", "c"])
})

it("keeps vowel signs in the same span as their consonant", () => {
  assert.deepEqual(characters("भारत"), ["भा", "र", "त"])
  assert.deepEqual(characters("தமிழ்"), ["த", "மி", "ழ்"])
})

it("keeps emoji made of several code points together", () => {
  assert.deepEqual(characters("👨‍👩‍👧🇮🇳"), ["👨‍👩‍👧", "🇮🇳"])
})
