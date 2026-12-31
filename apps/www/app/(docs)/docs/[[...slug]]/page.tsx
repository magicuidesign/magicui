import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { getDocComponents } from "@/mdx-components"
import { IconArrowLeft, IconArrowRight } from "@tabler/icons-react"
import type { BreadcrumbItem } from "fumadocs-core/breadcrumb"
import { getBreadcrumbItems } from "fumadocs-core/breadcrumb"
import { findNeighbour } from "fumadocs-core/page-tree"
import type { BreadcrumbList, TechArticle, WithContext } from "schema-dts"

import { getNeighboursFromConfig } from "@/config/docs"
import { siteConfig } from "@/config/site"
import { getDocsMarkdown } from "@/lib/docs"
import { docsMetadata } from "@/lib/docs-metadata"
import { source } from "@/lib/source"
import { absoluteUrl } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Contribute } from "@/components/contribute"
import { DocsCopyPage } from "@/components/docs-copy-page"
import { DocsTableOfContents } from "@/components/docs-toc"
import { SidebarCTA } from "@/components/sidebar-cta"

export const revalidate = false
export const dynamic = "force-static"
export const dynamicParams = false

export function generateStaticParams() {
  return source.generateParams()
}

interface DocPageProps {
  params: Promise<{
    slug: string[]
  }>
}

async function getDocFromParams({ params }: DocPageProps) {
  const { slug } = await params
  const page = source.getPage(slug)
  if (!page) notFound()
  const doc = page.data
  if (!doc.title || !doc.description) {
    notFound()
  }

  return { doc, page }
}

export async function generateMetadata({
  params,
}: DocPageProps): Promise<Metadata> {
  const { doc, page } = await getDocFromParams({ params })

  const { title, description } = docsMetadata[page.url] ?? doc

  const ogUrl = new URL(absoluteUrl("/og"))
  ogUrl.searchParams.set("title", doc.title)
  ogUrl.searchParams.set("description", doc.description ?? "")

  return {
    title: `${title} | ${siteConfig.name}`,
    description,
    alternates: { canonical: page.url },
    openGraph: {
      title,
      description,
      type: "article",
      url: absoluteUrl(page.url),
      images: [
        {
          url: ogUrl.toString(),
          width: 1200,
          height: 630,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogUrl.toString()],
      creator: "@dillionverma",
    },
  }
}

export default async function DocPage({ params }: DocPageProps) {
  const { doc, page } = await getDocFromParams({ params })
  const MDX = doc.body
  const slug = page.slugs.at(-1) ?? ""
  const related = docsMetadata[page.url]?.related.flatMap((name) => {
    const component = source.getPage(["components", name])
    return component ? [component] : []
  })
  const content = await doc.getText("raw")
  const configNeighbours = getNeighboursFromConfig(page.url)
  const treeNeighbours = findNeighbour(source.pageTree, page.url)
  const neighbours = {
    previous: configNeighbours.previous ?? treeNeighbours.previous,
    next: configNeighbours.next ?? treeNeighbours.next,
  }
  const breadcrumbs: BreadcrumbItem[] = [
    { name: source.pageTree.name, url: "/docs" },
    ...getBreadcrumbItems(page.url, source.pageTree, { includePage: true }),
  ]
  const lastBreadcrumb = breadcrumbs.at(-1)

  const resolveBreadcrumbName = (item: BreadcrumbItem): string => {
    if (typeof item.name === "string") {
      return item.name
    }

    if (typeof item.name === "number") {
      return `${item.name}`
    }

    return doc.title
  }

  const breadcrumbStructuredData: WithContext<BreadcrumbList> = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: breadcrumbs.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: resolveBreadcrumbName(item),
      item: absoluteUrl(item.url ?? page.url),
    })),
  }

  const docStructuredData: WithContext<TechArticle> = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: doc.title,
    name: doc.title,
    description: doc.description,
    url: absoluteUrl(page.url),
    inLanguage: "en-US",
    datePublished: doc.date?.toISOString().slice(0, 10),
    mainEntityOfPage: absoluteUrl(page.url),
    publisher: {
      "@type": "Organization",
      name: siteConfig.name,
      url: siteConfig.url,
      logo: {
        "@type": "ImageObject",
        url: `${siteConfig.url}/icon.png`,
      },
    },
    author: {
      "@type": "Organization",
      name: siteConfig.name,
      url: siteConfig.url,
    },
    isPartOf: {
      "@type": "CreativeWorkSeries",
      name: "Magic UI Documentation",
      url: absoluteUrl("/docs"),
    },
    wordCount: content ? content.split(/\s+/).length : 0,
  }

  const serializedDocStructuredData = JSON.stringify(docStructuredData).replace(
    /</g,
    "\\u003c"
  )
  const serializedBreadcrumbStructuredData = JSON.stringify(
    breadcrumbStructuredData
  ).replace(/</g, "\\u003c")

  const isComponentsIndex = page.url === "/docs/components"
  const contentWidthClass = isComponentsIndex
    ? "max-w-5xl md:px-4 lg:px-6"
    : "max-w-3xl md:px-0"

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializedDocStructuredData }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializedBreadcrumbStructuredData,
        }}
      />
      <div
        data-slot="docs"
        className="flex items-stretch text-[1.05rem] sm:text-[15px] xl:w-full"
      >
        <div className="flex min-w-0 flex-1 flex-col">
          <div
            className={`mx-auto flex w-full ${contentWidthClass} min-w-0 flex-1 flex-col gap-8 px-4 py-6 text-neutral-800 lg:py-8 dark:text-neutral-300`}
          >
            <div className="flex flex-col gap-2">
              <div className="flex flex-col gap-2">
                {breadcrumbs.length > 1 ? (
                  <nav
                    aria-label="Breadcrumb"
                    className="text-muted-foreground"
                  >
                    <ol className="flex flex-wrap items-center gap-1 text-sm">
                      {breadcrumbs.map((item) => {
                        const label = resolveBreadcrumbName(item)
                        const key = item.url ?? label
                        const isLast = item === lastBreadcrumb

                        return (
                          <li key={key} className="flex items-center gap-1">
                            {isLast ? (
                              <span
                                aria-current="page"
                                className="text-foreground font-medium"
                              >
                                {label}
                              </span>
                            ) : item.url ? (
                              <Link
                                href={item.url}
                                className="hover:text-foreground transition-colors"
                              >
                                {label}
                              </Link>
                            ) : (
                              <span>{label}</span>
                            )}
                            {!isLast ? <span aria-hidden="true">/</span> : null}
                          </li>
                        )
                      })}
                    </ol>
                  </nav>
                ) : null}
                <div className="flex items-start justify-between">
                  <h1 className="scroll-m-20 text-4xl font-semibold tracking-tight sm:text-3xl xl:text-4xl">
                    {doc.title}
                  </h1>
                  <div className="docs-nav bg-background/80 border-border/50 fixed inset-x-0 bottom-0 isolate z-50 flex items-center gap-2 border-t px-6 py-4 backdrop-blur-sm sm:static sm:z-0 sm:border-t-0 sm:bg-transparent sm:px-0 sm:pt-1.5 sm:backdrop-blur-none">
                    <DocsCopyPage
                      page={await getDocsMarkdown(content, slug)}
                      url={absoluteUrl(page.url)}
                    />
                    {neighbours.previous && (
                      <Button
                        variant="secondary"
                        size="icon"
                        className="extend-touch-target ml-auto size-8 shadow-none md:size-7"
                        asChild
                      >
                        <Link href={neighbours.previous.url}>
                          <IconArrowLeft />
                          <span className="sr-only">Previous</span>
                        </Link>
                      </Button>
                    )}
                    {neighbours.next && (
                      <Button
                        variant="secondary"
                        size="icon"
                        className="extend-touch-target size-8 shadow-none md:size-7"
                        asChild
                      >
                        <Link href={neighbours.next.url}>
                          <span className="sr-only">Next</span>
                          <IconArrowRight />
                        </Link>
                      </Button>
                    )}
                  </div>
                </div>
                {doc.description && (
                  <p className="text-muted-foreground text-[1.05rem] text-balance sm:text-base">
                    {doc.description}
                  </p>
                )}
              </div>
            </div>
            <div className="w-full flex-1 *:data-[slot=alert]:first:mt-0">
              <MDX components={getDocComponents(slug)} />
            </div>
            {related?.length ? (
              <nav
                aria-labelledby="related-components"
                className="border-t pt-6"
              >
                <h2 id="related-components" className="font-semibold">
                  Related components
                </h2>
                <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
                  {related.map((component) => (
                    <li key={component.url}>
                      <Link
                        href={component.url}
                        className="text-muted-foreground hover:text-foreground inline-block py-2 text-sm underline underline-offset-4"
                      >
                        {component.data.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ) : null}
          </div>
          <div
            className={`mx-auto hidden h-16 w-full ${contentWidthClass} items-center gap-2 px-4 sm:flex`}
          >
            {neighbours.previous && (
              <Button
                variant="secondary"
                size="sm"
                asChild
                className="shadow-none"
              >
                <Link href={neighbours.previous.url}>
                  <IconArrowLeft /> {neighbours.previous.name}
                </Link>
              </Button>
            )}
            {neighbours.next && (
              <Button
                variant="secondary"
                size="sm"
                className="ml-auto shadow-none"
                asChild
              >
                <Link href={neighbours.next.url}>
                  {neighbours.next.name} <IconArrowRight />
                </Link>
              </Button>
            )}
          </div>
        </div>
        {!isComponentsIndex ? (
          <div className="sticky top-[calc(var(--header-height)+1px)] z-30 ml-auto hidden h-[calc(100svh-var(--footer-height)+2rem)] w-84 flex-col gap-4 overflow-hidden overscroll-none xl:flex">
            <div className="h-(--top-spacing) shrink-0" />
            {doc.toc?.length ? (
              <div className="no-scrollbar overflow-y-auto px-8">
                <DocsTableOfContents toc={doc.toc} />
                <Contribute page={page} />
                <div className="h-8" />
                <SidebarCTA />
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </>
  )
}
