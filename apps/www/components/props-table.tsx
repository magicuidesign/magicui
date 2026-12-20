import catalog from "@/public/component-props.json"
import { TypeTable, type TypeNode } from "fumadocs-ui/components/type-table"
import { remark } from "remark"

import { getProps } from "@/lib/prop-reference"

const parser = remark()

function description(text: string) {
  const [paragraph] = parser.parse(text).children
  if (paragraph?.type !== "paragraph") return text
  return paragraph.children.map((node) => {
    const key = node.position?.start.offset
    if (node.type === "inlineCode") return <code key={key}>{node.value}</code>
    if (
      node.type === "link" &&
      (node.url.startsWith("https://") || node.url.startsWith("#"))
    ) {
      return (
        <a key={key} className="underline underline-offset-4" href={node.url}>
          {node.children.map((child) => child.type === "text" && child.value)}
        </a>
      )
    }
    return text.slice(node.position?.start.offset, node.position?.end.offset)
  })
}

export function PropsTable({ name }: { name: string }) {
  const rows = getProps(catalog, name)
  const type: Record<string, TypeNode> = {}
  for (const prop of rows) {
    type[prop.name] = {
      type: <code>{prop.type}</code>,
      typeDescription: <code>{prop.type}</code>,
      required: prop.required,
      description: description(prop.description),
      default: prop.default !== undefined && <code>{prop.default}</code>,
    }
  }

  return (
    <div className="relative my-6 wrap-anywhere [&_code]:wrap-anywhere">
      <details className="peer group open:rounded-2xl open:border open:pt-9">
        <summary className="text-muted-foreground hover:text-foreground absolute end-2 top-1 cursor-pointer list-none rounded-md px-2 py-1 text-xs font-medium underline-offset-4 hover:underline">
          <span className="group-open:hidden">Expand all</span>
          <span className="hidden group-open:inline">Collapse all</span>
        </summary>
        <dl className="divide-y text-sm">
          {rows.map((prop) => (
            <div key={prop.name} className="space-y-1.5 px-4 py-3">
              <dt className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <code className="font-medium">
                  {prop.name}
                  {!prop.required && "?"}
                </code>
                <code className="text-muted-foreground">{prop.type}</code>
              </dt>
              <dd>{type[prop.name].description}</dd>
              {prop.default !== undefined && (
                <dd className="text-muted-foreground">
                  Default <code>{prop.default}</code>
                </dd>
              )}
            </div>
          ))}
        </dl>
      </details>
      <TypeTable
        type={type}
        className="my-0 peer-open:hidden [&_button]:pe-8"
      />
    </div>
  )
}
