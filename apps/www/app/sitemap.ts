import type { MetadataRoute } from "next"

import { siteConfig } from "@/config/site"
import { examplePages } from "@/lib/example-catalog"
import { blogSource, showcaseSource, source } from "@/lib/source"

export const revalidate = false
export const dynamic = "force-static"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const domain = siteConfig.url
  const allDocs = source.getPages()
  const allBlogs = blogSource.getPages()
  const allShowcases = showcaseSource.getPages()

  return [
    {
      url: domain,
      lastModified: new Date(),
    },
    ...allDocs.map((post) => ({
      url: `${domain}${post.url}`,
      lastModified: post.data.date,
    })),
    { url: `${domain}/blog` },
    ...allBlogs.map((post) => ({
      url: `${domain}${post.url}`,
      lastModified: post.data.publishedOn,
    })),
    { url: `${domain}/showcase` },
    ...allShowcases.map((showcase) => ({
      url: `${domain}${showcase.url}`,
    })),
    { url: `${domain}/examples` },
    ...examplePages.map(({ slug }) => ({ url: `${domain}/examples/${slug}` })),
  ]
}
