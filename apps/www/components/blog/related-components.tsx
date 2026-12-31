import { blogComponents } from "@/config/blog-components"
import { isStaticComponentPreview } from "@/config/component-previews"
import { source } from "@/lib/source"
import { ComponentPreviewCard } from "@/components/component-preview-card"

export function RelatedComponents({ slug }: { slug: string }) {
  const components = blogComponents.get(slug)
  if (!components) return null

  return (
    <section
      aria-labelledby="related-components"
      className="mt-10 border-t pt-6"
    >
      <h2
        id="related-components"
        className="mb-4 scroll-m-28 text-xl font-semibold tracking-tight"
      >
        Related components
      </h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {components.map((name) => {
          const page = source.getPage(["components", name])
          if (!page) return null

          return (
            <ComponentPreviewCard
              key={name}
              name={page.data.title}
              href={page.url}
              slug={name}
              hasPreview
              isStatic={isStaticComponentPreview(name)}
            />
          )
        })}
      </div>
    </section>
  )
}
