import { Children, isValidElement, type ReactNode } from "react"
import type { TypeNode } from "fumadocs-ui/components/type-table"

const propHeaders = new Set(["Prop", "Property", "Prop name"])
const emptyDefaults = new Set(["", "-", "–", "—"])

function elements(children: ReactNode) {
  return Children.toArray(children).filter(
    isValidElement<{ children: ReactNode }>
  )
}

function text(children: ReactNode): string {
  return Children.toArray(children)
    .map((child) =>
      isValidElement<{ children: ReactNode }>(child)
        ? text(child.props.children)
        : String(child)
    )
    .join("")
}

export function getPropTypes(children: ReactNode) {
  const sections = elements(children)
  if (sections.length !== 2) return
  const [head, body] = sections
  const [header] = elements(head.props.children)
  if (!header) return

  const labels = elements(header.props.children).map((cell) =>
    text(cell.props.children)
  )
  if (
    labels.length !== 4 ||
    !propHeaders.has(labels[0]) ||
    labels[1] !== "Type" ||
    labels[2] !== "Default" ||
    labels[3] !== "Description"
  ) {
    return
  }

  const rows = elements(body.props.children)
  if (!rows.length) return
  const types: Record<string, TypeNode> = {}
  for (const row of rows) {
    const cells = elements(row.props.children)
    if (cells.length !== 4) return
    const [prop, type, initial, description] = cells
    const label = text(prop.props.children).trim()
    const starred = label.endsWith("*")
    const name = starred ? label.slice(0, -1) : label
    if (!name || Object.hasOwn(types, name) || name === "__proto__") return

    const value = text(initial.props.children).trim()
    types[name] = {
      type: type.props.children,
      typeDescription: type.props.children,
      description: description.props.children,
      required: starred || value === "Required",
      default:
        value === "Required" || emptyDefaults.has(value)
          ? undefined
          : initial.props.children,
    }
  }
  return types
}
