import { type Metadata } from "next"
import { notFound } from "next/navigation"

import { showcaseSource } from "@/lib/source"
import { absoluteUrl } from "@/lib/utils"
import { ShowcaseCard } from "@/components/sections/showcase"

export const revalidate = false
export const dynamic = "force-static"
export const dynamicParams = false

export function generateStaticParams() {
  return showcaseSource.generateParams()
}

interface PageProps {
  params: Promise<{
    slug: string[]
  }>
}

async function getDocFromParams({ params }: PageProps) {
  const { slug } = await params
  const page = showcaseSource.getPage(slug)
  if (!page) notFound()
  const doc = page.data
  if (!doc.title || !doc.description) {
    notFound()
  }

  return { doc, page }
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { doc, page } = await getDocFromParams({ params })

  if (!page) {
    return {}
  }

  const ogUrl = new URL(absoluteUrl("/og"))
  ogUrl.searchParams.set("title", doc.title ?? "")
  ogUrl.searchParams.set("description", doc.description ?? "")

  return {
    title: `${doc.title} | Magic UI Showcase`,
    description: doc.description,
    alternates: { canonical: page.url },
    openGraph: {
      title: doc.title,
      description: doc.description,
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
      title: doc.title,
      description: doc.description,
      images: [ogUrl.toString()],
    },
  }
}

export default async function PagePage({ params }: PageProps) {
  const { doc, page } = await getDocFromParams({ params })

  return (
    <article className="container max-w-2xl py-14">
      <h1 className="text-foreground mb-4 text-center text-5xl leading-[1.2] font-bold tracking-tighter">
        {doc.title}
      </h1>
      <p className="text-foreground/80 mx-auto mb-8 text-center text-lg font-medium tracking-tight text-balance">
        {doc.title} uses Magic UI to build their landing page.
      </p>
      <ShowcaseCard
        title={doc.title ?? ""}
        href={doc.href ?? page.url}
        image={doc.image ?? ""}
        affiliation={doc.affiliation ?? ""}
      />
    </article>
  )
}
