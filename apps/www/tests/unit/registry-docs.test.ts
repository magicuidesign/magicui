import assert from "node:assert/strict"
import { existsSync, readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import { it } from "node:test"
import { isDeepStrictEqual } from "node:util"
import componentIndex from "@/public/component-index.json" with { type: "json" }
import props from "@/public/component-props.json" with { type: "json" }
import config from "@/public/mcp.json" with { type: "json" }
import { formatRegistryFile } from "@/scripts/format-registry-file"
import { remark } from "remark"

import { docsConfig } from "@/config/docs"
import { siteConfig } from "@/config/site"
import { getDocsMarkdown } from "@/lib/docs"
import { registry } from "@/registry/index"

const www = path.join(import.meta.dirname, "../..")
const docsDir = path.join(www, "content/docs/components")
const itemNames = new Set(registry.items.map((item) => item.name))
const components = registry.items.filter((item) => item.type === "registry:ui")
const componentNames = components.map((item) => item.name)
// These components are documented on the page of another component.
const documentedElsewhere = new Map([
  ["client-tweet-card", "tweet-card#clienttweetcard"],
])

it("registers every component file in registry-ui.ts", () => {
  const unregistered = readdirSync(path.join(www, "registry/magicui"))
    .filter((file) => !file.includes(".type-test."))
    .map((file) => path.parse(file).name)
    .filter((name) => !componentNames.includes(name))
  assert.deepEqual(unregistered, [])
})

it("matches the component index to registry files and prop tables", () => {
  assert.deepEqual(
    componentIndex.components.map(({ name }) => name),
    componentNames.toSorted()
  )
  for (const entry of componentIndex.components) {
    const { name } = entry
    const item = components.find((component) => component.name === name)
    assert.ok(item, name)
    assert.equal(entry.description, item.description)
    assert.equal(entry.title, item.title)
    assert.deepEqual(entry.dependencies, item.dependencies ?? [], name)
    assert.deepEqual(entry.devDependencies, item.devDependencies ?? [], name)
    assert.deepEqual(
      entry.registryDependencies,
      item.registryDependencies ?? [],
      name
    )
    assert.deepEqual(entry.cssRules, Object.keys(item.css ?? {}), name)
    assert.deepEqual(entry.cssVarGroups, Object.keys(item.cssVars ?? {}), name)
    assert.equal(entry.registryUrl, `${siteConfig.url}/r/${name}.json`)
    assert.equal(
      entry.registryUrl,
      componentIndex.registry.replace("{name}", name)
    )
    const file = item.files?.[0]
    assert.ok(file, name)
    const source = readFileSync(path.join(www, "registry", file.path), "utf8")
    assert.equal(entry.useClient, /^["']use client["']/m.test(source), name)
    assert.ok(entry.propKeys.length, name)
    assert.deepEqual(
      entry.propKeys,
      Object.keys(props).filter((key) => key.startsWith(`${name}.`))
    )
    const examples = registry.items.filter(
      (example) =>
        example.type === "registry:example" &&
        example.registryDependencies?.includes(`@magicui/${name}`)
    )
    assert.deepEqual(
      entry.examples,
      examples.map((example) => example.name),
      name
    )
  }
})

it("links the index and matches each command to its full reference entry", () => {
  const short = readFileSync(path.join(www, "public/llms.txt"), "utf8")
  assert.ok(short.includes(`${siteConfig.url}/component-index.json`))
  const reference = readFileSync(path.join(www, "public/llms-full.txt"), "utf8")
  const entries = reference.split("===== COMPONENT: ")
  for (const component of componentIndex.components) {
    const { name, install, preview, docsUrl, registryUrl } = component
    const target = documentedElsewhere.get(name) ?? name
    assert.equal(docsUrl, `${siteConfig.url}/docs/components/${target}`)
    assert.ok(
      short.includes(`[${component.title}](${docsUrl}): \`@magicui/${name}\``)
    )
    assert.equal(install, `npx shadcn@latest add @magicui/${name}`)
    assert.equal(preview, `${install} --dry-run`)
    const entry = entries.find((text) => text.startsWith(`${name} =====`))
    assert.ok(
      entry?.includes(`\nPreview: ${preview}\nInstall: ${install}\n`),
      name
    )
    assert.ok(entry?.includes(`\nRegistry: ${registryUrl}\n`), name)
  }
})

it("parses each source file in llms-full.txt as a Markdown code block", () => {
  const reference = readFileSync(path.join(www, "public/llms-full.txt"), "utf8")
  const files = [...reference.matchAll(/^--- file: (.+) ---$/gm)]
  const blocks = remark()
    .parse(reference)
    .children.filter((node) => node.type === "code")
  assert.ok(files.length > 0)
  assert.equal(blocks.length, files.length)
  for (const [i, block] of blocks.entries()) {
    assert.equal(block.lang, path.extname(files[i][1]).slice(1))
    assert.ok(block.value.trim(), files[i][1])
  }
})

it("keeps Markdown fences in source comments inside the file's code block", () => {
  const source = [
    "/*",
    "````tsx",
    "<Example />",
    "````",
    "   ``````",
    "*/",
    "export const value = 1",
  ].join("\n")
  const markdown = formatRegistryFile("example.tsx", source)
  const blocks = remark()
    .parse(markdown)
    .children.filter((node) => node.type === "code")
  assert.deepEqual(
    blocks.map((block) => block.value),
    [source]
  )
})

it("keeps the MCP client configuration separate from tool requests", () => {
  assert.deepEqual(config, {
    mcpServers: {
      "magicuidesign-mcp": {
        command: "npx",
        args: ["-y", "@magicuidesign/mcp@latest"],
      },
    },
  })
  const { mcp } = componentIndex
  assert.equal(mcp.configUrl, `${siteConfig.url}/mcp.json`)
  assert.deepEqual(mcp.list, {
    name: "listRegistryItems",
    arguments: { kind: "component" },
  })
  assert.equal(mcp.get.name, "getRegistryItem")
  assert.ok(componentNames.includes(mcp.get.arguments.name))
  const docs = readFileSync(path.join(www, "content/docs/mcp.mdx"), "utf8")
  const snippets = [...docs.matchAll(/```json\s+([\s\S]*?)```/g)].map(
    ([, code]): unknown => JSON.parse(code)
  )
  assert.ok(snippets.some((snippet) => isDeepStrictEqual(snippet, config)))
  assert.ok(
    snippets.some((snippet) => isDeepStrictEqual(snippet, mcp.get.arguments))
  )
})

it("has a docs page and a sidebar link for every component", () => {
  const links = new Set(
    docsConfig.sidebarNav.flatMap((section) =>
      section.items?.map((item) => item.href)
    )
  )
  const missing = componentNames
    .filter((name) => !documentedElsewhere.has(name))
    .filter(
      (name) =>
        !existsSync(path.join(docsDir, `${name}.mdx`)) ||
        !links.has(`/docs/components/${name}`)
    )
  assert.deepEqual(missing, [])
})

it("links every component page once in the Markdown index", async () => {
  const index = readFileSync(path.join(docsDir, "index.mdx"), "utf8")
  const markdown = await getDocsMarkdown(index, "components")
  const links = [...markdown.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)].map(
    ([, href]) => href
  )
  const pages = readdirSync(docsDir)
    .filter((file) => file.endsWith(".mdx") && file !== "index.mdx")
    .map(
      (file) => `${siteConfig.url}/docs/components/${path.parse(file).name}.md`
    )
  assert.deepEqual(links.sort(), pages.sort())
})

it("keeps the component list tag literal in code samples", async () => {
  const example = "```mdx\n<ComponentsList />\n```"
  assert.equal(await getDocsMarkdown(example, "components"), example)
})

it("previews only examples that are in the registry", () => {
  const unknown = readdirSync(docsDir).flatMap((page) => {
    const source = readFileSync(path.join(docsDir, page), "utf8")
    return [...source.matchAll(/<ComponentPreview[^>]*?\sname="([^"]+)"/g)]
      .map((match) => match[1])
      .filter((name) => !itemNames.has(name))
      .map((name) => `${page}: ${name}`)
  })
  assert.deepEqual(unknown, [])
})
