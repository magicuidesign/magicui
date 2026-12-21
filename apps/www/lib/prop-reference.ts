import { remark } from "remark"

export interface PropInfo {
  name: string
  type: string
  required: boolean
  description: string
  default?: string
}

export type PropCatalog = Record<string, PropInfo[]>

const parser = remark()
const tableTag =
  /^<PropsTable(?:\s+name=["']([\w-]+\.\w+(?:\.\w+)?)["'])?\s*\/>$/

export function propTableReferences(markdown: string, slug: string) {
  if (!markdown.includes("<PropsTable")) return []
  return parser.parse(markdown).children.flatMap((node) => {
    if (node.type !== "html" || !node.value.startsWith("<PropsTable")) return []
    const match = tableTag.exec(node.value.trim())
    const start = node.position?.start.offset
    const end = node.position?.end.offset
    if (!match || start === undefined || end === undefined) {
      throw new Error(
        `Invalid PropsTable in ${slug} at line ${node.position?.start.line}`
      )
    }
    return [{ name: match[1] ?? slug, start, end }]
  })
}

export function primaryExport(slug: string, names: string[]) {
  const normalized = slug.replaceAll("-", "").toLowerCase()
  const matches = names.filter((name) => name.toLowerCase() === normalized)
  if (matches.length === 1) return matches[0]
  if (!matches.length && names.includes("default")) return "default"
  throw new Error(`Use an explicit PropsTable name for ${slug}.`)
}

function tableKey(catalog: PropCatalog, name: string) {
  if (name.includes(".")) return name
  const exports = Object.keys(catalog)
    .filter((key) => key.startsWith(`${name}.`))
    .map((key) => key.slice(name.length + 1))
  return `${name}.${primaryExport(name, exports)}`
}

export function getProps(catalog: PropCatalog, name: string) {
  const rows = catalog[tableKey(catalog, name)]
  if (!rows?.length) {
    throw new Error(
      `Missing props for ${name}. Run pnpm --filter www build:props.`
    )
  }
  return rows
}

function code(value: string) {
  const escaped = value.replaceAll("|", "\\|")
  return value.includes("`") ? `\`\` ${escaped} \`\`` : `\`${escaped}\``
}

export function propsMarkdown(rows: PropInfo[]) {
  return [
    "| Prop | Type | Default | Description |",
    "| --- | --- | --- | --- |",
    ...rows.map((prop) => {
      const value = prop.default === undefined ? "-" : code(prop.default)
      const description = prop.description.replaceAll("|", "\\|")
      return `| ${code(prop.name)} | ${code(prop.type)} | ${prop.required ? "Required" : value} | ${description} |`
    }),
  ].join("\n")
}

export function expandPropTables(
  markdown: string,
  catalog: PropCatalog,
  slug: string
) {
  let output = ""
  let offset = 0
  for (const { name, start, end } of propTableReferences(markdown, slug)) {
    output +=
      markdown.slice(offset, start) + propsMarkdown(getProps(catalog, name))
    offset = end
  }
  return output + markdown.slice(offset)
}
