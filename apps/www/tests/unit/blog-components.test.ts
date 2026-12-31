import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import path from "node:path"
import { it } from "node:test"

import { blogComponents } from "@/config/blog-components"

const content = path.join(import.meta.dirname, "../../content")

it("matches blog posts to distinct published component demos", () => {
  for (const [post, components] of blogComponents) {
    assert.ok(existsSync(path.join(content, "blog", `${post}.mdx`)), post)
    assert.ok(components.length > 0, post)
    assert.equal(new Set(components).size, components.length, post)

    for (const slug of components) {
      const doc = readFileSync(
        path.join(content, "docs/components", `${slug}.mdx`),
        "utf8"
      )
      assert.match(doc, /^published: true$/m, slug)
      assert.match(doc, /<ComponentPreview\s/, slug)
    }
  }
})
