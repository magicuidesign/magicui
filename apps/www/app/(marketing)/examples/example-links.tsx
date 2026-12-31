import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

import { siteConfig } from "@/config/site"
import type { ExampleLink } from "@/lib/example-catalog"
import { constructMetadata } from "@/lib/utils"

export function exampleMetadata({ slug, title, description }: ExampleLink) {
  const url = `${siteConfig.url}/examples${slug ? `/${slug}` : ""}`
  const image = new URL("/og", siteConfig.url)
  image.searchParams.set("title", title)
  const metadata = constructMetadata({
    title: `${title} | Magic UI`,
    description,
    image: image.href,
    alternates: { canonical: url },
  })
  return { ...metadata, openGraph: { ...metadata.openGraph, url } }
}

export function ExampleLinks({
  title,
  items,
}: {
  title: string
  items: readonly ExampleLink[]
}) {
  return (
    <section className="mt-12">
      <h2 className="mb-4 text-2xl font-semibold tracking-tight">{title}</h2>
      <ul className="grid gap-4 md:grid-cols-2">
        {items.map((item) => (
          <li key={item.slug}>
            <Link
              href={`/examples/${item.slug}`}
              prefetch={false}
              className="hover:bg-muted/50 focus-visible:ring-ring block h-full rounded-xl border p-5 focus-visible:ring-2"
            >
              <span className="flex items-center justify-between gap-2 font-medium">
                {item.title}
                <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" />
              </span>
              <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
                {item.description}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
