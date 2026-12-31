import { type MetadataRoute } from "next"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/public/"],
    },
    sitemap: "https://magicui.design/sitemap.xml",
  }
}
