import catalog from "@/public/component-props.json"

import { expandPropTables } from "@/lib/prop-reference"
import { getRegistryItem } from "@/lib/registry"

export const getDocsMarkdown = async (markdown: string, slug: string) => {
  const content = expandPropTables(markdown, catalog, slug)
  const componentSourceMatches = [
    ...content.matchAll(/<ComponentSource\s+name="([^"]+)"[^>]*>/g),
  ]
  if (componentSourceMatches.length === 0) {
    return content
  }

  const replacements = await Promise.all(
    componentSourceMatches.map(async ([fullMatch, name]) => {
      const component = await getRegistryItem(name)
      if (!component?.files?.[0]?.content) {
        return fullMatch
      }

      return `\`\`\`tsx\n${component.files[0].content}\n\`\`\``
    })
  )

  let previousIndex = 0
  let nextContent = ""

  for (const [index, match] of componentSourceMatches.entries()) {
    const startIndex = match.index ?? previousIndex
    nextContent += content.slice(previousIndex, startIndex)
    nextContent += replacements[index]
    previousIndex = startIndex + match[0].length
  }

  return `${nextContent}${content.slice(previousIndex)}`
}
