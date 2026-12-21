import {
  hasComponentPreview,
  isStaticComponentPreview,
} from "@/config/component-previews"
import { source } from "@/lib/source"
import { ComponentPreviewCard } from "@/components/component-preview-card"

export function ComponentsList() {
  const components = source.pageTree.children.find(
    (page) => page.$id === "components"
  )

  if (components?.type !== "folder") {
    return null
  }

  const list = components.children.filter(
    (component) => component.type === "page"
  )

  return (
    <div className="not-prose mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {list.map((component) => {
        const slug = component.url.replace(/^\/docs\/components\//, "")
        const page = source.getPage(["components", slug])
        const name =
          typeof component.name === "string"
            ? component.name
            : (page?.data.title ?? slug)
        const description = page?.data.description

        return (
          <ComponentPreviewCard
            key={component.$id ?? slug}
            name={name}
            href={component.url}
            slug={slug}
            description={description}
            hasPreview={hasComponentPreview(slug)}
            isStatic={isStaticComponentPreview(slug)}
          />
        )
      })}
    </div>
  )
}
