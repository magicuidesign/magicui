import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { expandPropTables, type PropCatalog } from "@/lib/prop-reference"

const row = { type: "number", required: false, description: "Speed." }
const catalog: PropCatalog = {
  "magic-card.MagicCard": [{ ...row, name: "speed", default: "2" }],
  "magic-card.MagicCardProps": [{ ...row, name: "other" }],
  "terminal.Line": [
    { name: "mode", type: '"a" | "b"', required: true, description: "A | B" },
  ],
}

describe("expandPropTables", () => {
  it("replaces the tag with the table of the primary export", () => {
    const output = expandPropTables(
      "Before\n\n<PropsTable />\n\nAfter",
      catalog,
      "magic-card"
    )
    assert.equal(
      output,
      [
        "Before",
        "",
        "| Prop | Type | Default | Description |",
        "| --- | --- | --- | --- |",
        "| `speed` | `number` | `2` | Speed. |",
        "",
        "After",
      ].join("\n")
    )
  })

  it("uses the named export and escapes pipes in cells", () => {
    const output = expandPropTables(
      '<PropsTable name="terminal.Line" />',
      catalog,
      "terminal"
    )
    assert.ok(
      output.endsWith('| `mode` | `"a" \\| "b"` | Required | A \\| B |')
    )
  })

  it("keeps a tag that is an example in a code block", () => {
    const markdown = "```mdx\n<PropsTable />\n```"
    assert.equal(expandPropTables(markdown, catalog, "magic-card"), markdown)
  })

  it("rejects a malformed tag and an unknown component", () => {
    assert.throws(() =>
      expandPropTables("<PropsTable nam='x' />", catalog, "magic-card")
    )
    assert.throws(() => expandPropTables("<PropsTable />", catalog, "missing"))
  })
})
