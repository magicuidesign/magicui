import assert from "node:assert/strict"
import { existsSync, readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import { it } from "node:test"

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

it("links each llms.txt component to its docs", () => {
  const catalog = readFileSync(path.join(www, "public/llms.txt"), "utf8")
  for (const { name, title } of components) {
    const target = documentedElsewhere.get(name) ?? name
    const href = `${siteConfig.url}/docs/components/${target}`
    assert.ok(
      catalog.includes(`[${title || name}](${href})`),
      `Expected ${name} to link to ${href}`
    )
  }
})

it("includes the matching install command in each full reference entry", () => {
  const reference = readFileSync(path.join(www, "public/llms-full.txt"), "utf8")
  const entries = reference.split("===== COMPONENT: ")
  for (const name of componentNames) {
    const entry = entries.find((text) => text.startsWith(`${name} =====`))
    assert.ok(
      entry?.includes(`\nInstall: npx shadcn@latest add @magicui/${name}\n`),
      `Missing install command for ${name}`
    )
  }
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
