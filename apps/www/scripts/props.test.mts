import assert from "node:assert/strict"
import { readdir, readFile } from "node:fs/promises"
import { test } from "node:test"
import { remark } from "remark"
import remarkGfm from "remark-gfm"

import {
  expandPropTables,
  getProps,
  propsMarkdown,
  propTableReferences,
} from "../lib/prop-reference"
import { buildProps } from "./build-props"

const catalog = await buildProps("check")
const parser = remark().use(remarkGfm)

test("agent references and MCP registry sources match the documented exports", async () => {
  const full = await readFile("public/llms-full.txt", "utf8")
  const slugs = new Set<string>()
  for (const [name, rows] of Object.entries(catalog)) {
    const [slug] = name.split(".")
    slugs.add(slug)
    const section = full
      .split(`===== COMPONENT: ${slug} =====`)
      .at(1)
      ?.split("===== COMPONENT: ")
      .at(0)
    assert.ok(section?.includes(propsMarkdown(rows)), name)
  }
  await Promise.all(
    Array.from(slugs, async (slug) => {
      const path = `registry/magicui/${slug}.tsx`
      const [source, item] = await Promise.all([
        readFile(path, "utf8"),
        readFile(`public/r/${slug}.json`, "utf8"),
      ])
      const { files }: { files: { path: string; content: string }[] } =
        JSON.parse(item)
      const file = files.find((entry) => entry.path === path)
      assert.ok(file, path)
      assert.equal(file.content.trim(), source.trim(), path)
    })
  )
})

function prop(name: string, key: string) {
  const value = getProps(catalog, name).find((row) => row.name === key)
  assert.ok(value, `Missing ${name}.${key}`)
  return value
}

test("the component signatures determine names, required flags and types", () => {
  const button = getProps(
    catalog,
    "interactive-hover-button.InteractiveHoverButton"
  )
  assert.ok(button.some(({ name }) => name === "children"))
  assert.ok(
    !button.some(({ name }) => name === "text" || name === "onMouseMove")
  )
  assert.equal(prop("bento-grid.BentoGrid", "children").required, true)
  assert.equal(prop("bento-grid.BentoGrid", "className").required, false)
  assert.equal(
    prop("spinning-text.SpinningText", "children").type,
    "string | string[]"
  )
  assert.equal(prop("number-ticker.NumberTicker", "value").type, "number")
  assert.match(
    prop("sparkles-text.SparklesText", "children").type,
    /ReactNode$/
  )
  assert.match(
    prop("dither.Dither", "shader").description,
    /\[Shader\]\(#shader\)/
  )
})

test("defaults survive wrappers, aliases, constants and falsy values", () => {
  assert.equal(prop("animated-list.AnimatedList", "delay").default, "1000")
  assert.equal(prop("dock.Dock", "iconSize").default, "40")
  assert.equal(prop("text-3d-flip.default", "as").default, '"p"')
  assert.equal(prop("animated-beam.AnimatedBeam", "reverse").default, "false")
  assert.equal(prop("animated-beam.AnimatedBeam", "delay").default, "0")
  assert.equal(prop("magic-card.MagicCard", "glowSize").default, "420")
  assert.equal(prop("confetti.Confetti.options", "angle").default, "90")
  assert.equal(prop("video-text.VideoText", "fontSize").default, "20")
  assert.equal(
    prop("typing-animation.TypingAnimation", "typeSpeed").default,
    "duration"
  )
  assert.equal(prop("terminal.TypingAnimation", "duration").default, "60")
})

test("Markdown export preserves examples, rejects unknown exports and replaces only actual tags", () => {
  const tag = '<PropsTable name="bento-grid.BentoGrid" />'
  const example = ["```mdx", tag, "```"].join("\n")
  const source = [example, tag, tag].join("\n\n")
  const expected = propsMarkdown(getProps(catalog, "bento-grid.BentoGrid"))
  assert.equal(
    expandPropTables(source, catalog),
    [example, expected, expected].join("\n\n")
  )
  assert.throws(
    () => expandPropTables('<PropsTable name="test.Missing" />', catalog),
    /Missing props/
  )
  assert.throws(
    () => propTableReferences("<PropsTable />"),
    /Invalid PropsTable/
  )
})

test("each component uses generated tables with complete descriptions and four Markdown columns", async () => {
  const dir = "content/docs/components"
  const docs = (await readdir(dir)).filter(
    (file) => file.endsWith(".mdx") && file !== "index.mdx"
  )
  await Promise.all(
    docs.map(async (file) => {
      const source = await readFile(`${dir}/${file}`, "utf8")
      assert.doesNotMatch(source, /^\| (?:Prop|Property|Prop name)\s*\|/m, file)
      const refs = propTableReferences(source)
      assert.ok(refs.length, file)
      for (const { name } of refs) {
        const props = getProps(catalog, name)
        const [table] = parser.parse(propsMarkdown(props)).children
        assert.equal(table.type, "table")
        assert.equal(table.children.length, props.length + 1, name)
        for (const row of table.children)
          assert.equal(row.children.length, 4, name)
        for (const row of props) {
          const id = `${name}.${row.name}`
          assert.ok(row.description.trim(), id)
          assert.ok(row.type && !row.type.includes("import("), id)
          if (row.required) assert.equal(row.default, undefined, id)
        }
      }
    })
  )
})
