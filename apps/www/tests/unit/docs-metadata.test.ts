import assert from "node:assert/strict"
import { it } from "node:test"

import { getFlattenedDocsNav } from "@/config/docs"
import { docsMetadata } from "@/lib/docs-metadata"

it("uses distinct search copy and links to other documented components", () => {
  const pages = new Set(getFlattenedDocsNav().map((item) => item.url))
  const titles = new Set<string>()
  const descriptions = new Set<string>()

  for (const [url, metadata] of Object.entries(docsMetadata)) {
    assert.ok(metadata && pages.has(url), url)
    const { title, description, related } = metadata
    assert.ok(title.trim() && !titles.has(title), url)
    assert.ok(description.trim() && !descriptions.has(description), url)
    titles.add(title)
    descriptions.add(description)

    assert.equal(new Set(related).size, related.length, url)
    for (const slug of related) {
      const target = `/docs/components/${slug}`
      assert.notEqual(target, url)
      assert.ok(pages.has(target), `${url} links to ${target}`)
    }
  }
})
