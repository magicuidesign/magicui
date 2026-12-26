import assert from "node:assert/strict"
import { readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import { it } from "node:test"

import { getDocsMarkdown } from "@/lib/docs"
import { packageManagerCommands } from "@/lib/package-manager"
import { ui } from "@/registry/registry-ui"

const docsDir = path.join(import.meta.dirname, "../../content/docs/components")
const cliTab = /<TabsContent\s+value=["']cli["']\s*>([\s\S]*?)<\/TabsContent>/
const manualTab =
  /<TabsContent\s+value=["']manual["']\s*>([\s\S]*?)<\/TabsContent>/
const sourceTag = /<ComponentSource\s+name=["']([\w-]+)["']/g
const installTag = /<InstallDependencies\s*\/>/g
const handwrittenInstall =
  /^(?:npm install|(?:pnpm|yarn|bun) add)\b|\bshadcn\S* add\b/m
const command = /^(npm install|npx shadcn@latest add) (.+)$/gm
const cssBlock = /```css[^\n]*\n([\s\S]*?)```/g
const whitespace = /\s+/g
const ruleStart = /\s*\{/g
const items = new Map(ui.map((item) => [item.name, item]))

function manual(slug: string) {
  const raw = readFileSync(path.join(docsDir, `${slug}.mdx`), "utf8")
  const section = manualTab.exec(raw)?.at(1)
  assert.ok(section, `Missing Manual tab in ${slug}`)
  return section
}

for (const page of readdirSync(docsDir).filter(
  (file) => file.endsWith(".mdx") && file !== "index.mdx"
)) {
  const slug = path.parse(page).name
  it(`offers a CLI install for each component in the ${slug} Manual tab`, () => {
    const raw = readFileSync(path.join(docsDir, page), "utf8")
    const cli = cliTab.exec(raw)?.at(1)
    assert.ok(cli, `Missing CLI tab in ${slug}`)
    const commands = cli.match(command)
    for (const [, name] of manual(slug).matchAll(sourceTag)) {
      const install = `npx shadcn@latest add @magicui/${name}`
      assert.ok(commands?.includes(install), `Missing CLI command: ${install}`)
    }
  })

  it(`lists dependencies before the source in the ${slug} Manual tab`, async () => {
    const section = manual(slug)
    const sources = [...section.matchAll(sourceTag)].map(([, name]) => name)
    assert.ok(sources.includes(slug), "Missing component source")
    assert.doesNotMatch(
      section,
      handwrittenInstall,
      "Use <InstallDependencies />"
    )
    assert.equal(
      section.match(installTag)?.length,
      1,
      "Expected one <InstallDependencies />"
    )

    const output = await getDocsMarkdown(section, slug)
    assert.doesNotMatch(output, installTag)
    const firstSource = output.indexOf("```tsx")
    assert.ok(firstSource >= 0, "Missing source code in copied Markdown")
    const packages: string[] = []
    const components = sources.map((name) => `@magicui/${name}`)
    for (const [, tool, deps] of output
      .slice(0, firstSource)
      .matchAll(command)) {
      const target = tool === "npm install" ? packages : components
      target.push(...deps.split(" "))
    }
    for (const installed of [packages, components]) {
      assert.equal(
        new Set(installed).size,
        installed.length,
        "Duplicate dependency"
      )
    }
    for (const name of sources) {
      const item = items.get(name)
      assert.ok(item, `Unknown component: ${name}`)
      for (const dep of item.dependencies ?? []) {
        assert.ok(
          packages.includes(dep),
          `Missing npm package ${dep} for ${name}`
        )
      }
      for (const dep of item.registryDependencies ?? []) {
        assert.ok(
          components.includes(dep),
          `Missing registry item ${dep} for ${name}`
        )
      }
    }
  })
}

for (const item of ui.filter((entry) => entry.css || entry.cssVars)) {
  it(`documents the registry CSS for ${item.name} in Manual`, () => {
    const css = [...manual(item.name).matchAll(cssBlock)]
      .map(([, code]) => code)
      .join("\n")
      .replace(whitespace, " ")
      .replace(ruleStart, "{")
    for (const selector of Object.keys(item.css ?? {})) {
      assert.ok(css.includes(`${selector}{`), `Missing CSS rule: ${selector}`)
    }
    for (const variables of Object.values(item.cssVars ?? {})) {
      for (const name of Object.keys(variables)) {
        assert.ok(css.includes(`--${name}:`), `Missing CSS variable: --${name}`)
      }
    }
  })
}

it("keeps the default export used by the Text 3D Flip guide", async () => {
  const slug = "text-3d-flip"
  const output = await getDocsMarkdown(manual(slug), slug)
  assert.match(output, /^export default Text3DFlip\b/m)
})

it("installs react-tweet once for both Tweet Card sources", async () => {
  const section = manual("tweet-card")
  assert.ok(section.includes('name="client-tweet-card"'))
  const output = await getDocsMarkdown(section, "tweet-card")
  assert.deepEqual(output.match(command), ["npm install react-tweet"])
})

it("expands adjacent installation steps without blank lines", async () => {
  const section = [
    "<Steps>",
    "<InstallDependencies />",
    "<Step>Copy the code.</Step>",
    '<ComponentSource name="file-tree" />',
    "<Step>Update the import paths.</Step>",
    "</Steps>",
  ]
  const compact = await getDocsMarkdown(section.join("\n"), "file-tree")
  assert.ok(
    compact.includes("npm install @radix-ui/react-accordion lucide-react")
  )
  assert.ok(compact.includes("</Step>\n```tsx\n"))
  assert.ok(compact.includes("```\n<Step>Update the import paths.</Step>"))
  assert.doesNotMatch(compact, sourceTag)
})

it("omits an empty step and keeps tags inside code examples intact", async () => {
  const example =
    '```mdx\n<InstallDependencies />\n<ComponentSource name="globe" />\n```'
  const raw = `<InstallDependencies />\n\n${example}`
  assert.equal((await getDocsMarkdown(raw, "marquee")).trim(), example)
})

it("runs shadcn through yarn dlx in typed and generated commands", () => {
  const typed = packageManagerCommands("npx shadcn@latest add @magicui/marquee")
  assert.equal(typed?.__yarn__, "yarn dlx shadcn@latest add @magicui/marquee")
})
