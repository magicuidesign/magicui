import assert from "node:assert/strict"
import { it } from "node:test"

import { getDocsMarkdown } from "@/lib/docs"

const sourceTag = /<ComponentSource\s+name=["']([\w-]+)["']/g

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
