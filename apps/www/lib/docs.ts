import catalog from "@/public/component-props.json" with { type: "json" }
import { remark } from "remark"

import { getFlattenedDocsNav } from "@/config/docs"
import { siteConfig } from "@/config/site"
import { getInstallCommands, installHeading } from "@/lib/manual-install"
import { expandPropTables } from "@/lib/prop-reference"
import { getRegistryItem } from "@/lib/registry"

// Parse tags individually, even when several steps share one Markdown block.
const parser = remark().data("micromarkExtensions", [
  { disable: { null: ["htmlFlow"] } },
])
const installTag = /^<InstallDependencies\s*\/>$/
const sourceTag = /^<ComponentSource\s+name=["']([\w-]+)["'][^>]*\/>$/
const listTag = /^<ComponentsList\s*\/>$/

function componentsMarkdown() {
  return getFlattenedDocsNav()
    .filter(({ url }) => url.startsWith("/docs/components/"))
    .map(({ name, url }) => `- [${name}](${siteConfig.url}${url}.md)`)
    .join("\n")
}

function installMarkdown(slug: string) {
  const commands = getInstallCommands(slug)
  if (!commands.length) return ""
  const blocks = commands.map(({ __npm__ }) => `\`\`\`bash\n${__npm__}\n\`\`\``)
  return [`<Step>${installHeading}</Step>`, ...blocks].join("\n\n")
}

async function sourceMarkdown(name: string, tag: string) {
  const source = (await getRegistryItem(name))?.files?.at(0)?.content
  return source ? `\`\`\`tsx\n${source}\n\`\`\`` : tag
}

export async function getDocsMarkdown(markdown: string, slug: string) {
  const content = expandPropTables(markdown, catalog, slug)
  // Keep unchanged text and tag replacements in document order.
  const parts: Promise<string>[] = []
  // Track where to resume copying the original text after each replaced tag.
  let offset = 0

  // Code fences and inline code are examples, not installation steps.
  const nodes = parser
    .parse(content)
    .children.flatMap((block) =>
      block.type === "paragraph" ? block.children : []
    )
  for (const node of nodes) {
    if (node.type !== "html") continue
    const tag = node.value.trim()
    const name = sourceTag.exec(tag)?.at(1)
    const start = node.position?.start.offset
    const end = node.position?.end.offset
    if (start === undefined || end === undefined) continue

    let replacement: string | Promise<string>
    if (name) replacement = sourceMarkdown(name, tag)
    else if (installTag.test(tag)) replacement = installMarkdown(slug)
    else if (listTag.test(tag)) replacement = componentsMarkdown()
    else continue

    parts.push(Promise.resolve(content.slice(offset, start)))
    parts.push(Promise.resolve(replacement))
    offset = end
  }

  return (await Promise.all(parts)).join("") + content.slice(offset)
}
