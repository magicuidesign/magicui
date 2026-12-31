import Link from "next/link"

import { collections, guides } from "@/lib/example-catalog"

import { ExampleLinks, exampleMetadata } from "./example-links"

const title = "React component examples"
const description =
  "Compare animations by use case or open a working example with source code and installation commands."

export const metadata = exampleMetadata({ slug: "", title, description })

export default function ExamplesPage() {
  return (
    <article className="container max-w-5xl py-12 md:py-16">
      <h1 className="text-4xl font-bold tracking-tighter md:text-5xl">
        {title}
      </h1>
      <p className="text-muted-foreground mt-4 max-w-2xl text-lg">
        {description}{" "}
        <Link
          href="/docs/components"
          className="text-foreground underline underline-offset-4"
        >
          Browse all components
        </Link>
      </p>
      <ExampleLinks title="Component collections" items={collections} />
      <ExampleLinks title="Example guides" items={guides} />
    </article>
  )
}
