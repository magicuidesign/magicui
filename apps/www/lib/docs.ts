import catalog from "@/public/component-props.json" with { type: "json" }
import { remark } from "remark"

import { getInstallCommands, installHeading } from "@/lib/manual-install"
import { expandPropTables } from "@/lib/prop-reference"
import { getRegistryItem } from "@/lib/registry"

// Parse tags individually, even when several steps share one Markdown block.
const parser = remark().data("micromarkExtensions", [
  { disable: { null: ["htmlFlow"] } },
])
const installTag = /^<InstallDependencies\s*\/>$/
const sourceTag = /^<ComponentSource\s+name=["']([\w-]+)["'][^>]*\/>$/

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
    if (!name && !installTag.test(tag)) continue
    const start = node.position?.start.offset
    const end = node.position?.end.offset
    if (start === undefined || end === undefined) continue

    parts.push(Promise.resolve(content.slice(offset, start)))
    parts.push(
      name ? sourceMarkdown(name, tag) : Promise.resolve(installMarkdown(slug))
    )
    offset = end
  }

  return (await Promise.all(parts)).join("") + content.slice(offset)
}
