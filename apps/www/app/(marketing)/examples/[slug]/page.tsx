import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft } from "lucide-react"

import { collections, examplePages } from "@/lib/example-catalog"
import { packageManagerCommands } from "@/lib/package-manager"
import { CodeBlockCommand } from "@/components/code-block-command"
import { ComponentPreview } from "@/components/component-preview"
import { examples } from "@/registry/registry-examples"
import { ui } from "@/registry/registry-ui"

import { ExampleLinks, exampleMetadata } from "../example-links"

export const dynamicParams = false

export function generateStaticParams() {
  return examplePages.map(({ slug }) => ({ slug }))
}

interface ExamplePageProps {
  params: Promise<{ slug: string }>
}

function getExample(slug: string) {
  const page = examplePages.find((item) => item.slug === slug)
  if (!page) notFound()
  return page
}

export async function generateMetadata({ params }: ExamplePageProps) {
  return exampleMetadata(getExample((await params).slug))
}

function ComponentLink({ slug }: { slug: string }) {
  const component = ui.find((item) => item.name === slug)
  if (!component) throw new Error(`Missing component: ${slug}`)

  return (
    <Link
      href={`/docs/components/${slug}`}
      className="font-medium underline underline-offset-4"
    >
      {component.title}
    </Link>
  )
}

function Installation({ demo }: { demo: string }) {
  const item = examples.find((example) => example.name === demo)
  const dependencies = item?.registryDependencies
  const component = dependencies?.find((name) => name.startsWith("@magicui/"))
  if (!item || !dependencies || !component) {
    throw new Error(`Missing example dependencies: ${demo}`)
  }

  const commands = [`npx shadcn@latest add ${dependencies.join(" ")}`]
  if (item.dependencies?.length) {
    commands.push(`npm install ${item.dependencies.join(" ")}`)
  }

  return (
    <section className="mt-10">
      <h2 className="text-2xl font-semibold tracking-tight">
        Use this example
      </h2>
      <p className="mt-3 leading-7">
        Install <ComponentLink slug={component.slice("@magicui/".length)} /> and
        its dependencies in your shadcn/ui project. Then copy the source from
        the Code tab into a new TSX file.
      </p>
      {commands.map((command) => (
        <figure
          key={command}
          data-rehype-pretty-code-figure=""
          className="[&_pre]:wrap-anywhere [&_pre]:whitespace-pre-wrap"
        >
          <CodeBlockCommand {...packageManagerCommands(command)} />
        </figure>
      ))}
    </section>
  )
}

export default async function ExamplePage({ params }: ExamplePageProps) {
  const page = getExample((await params).slug)
  return (
    <article className="container max-w-5xl py-10 md:py-14">
      <Link
        className="text-muted-foreground hover:text-foreground inline-flex items-center gap-2 text-sm"
        href="/examples"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        All examples
      </Link>
      <h1 className="mt-5 text-4xl font-bold tracking-tighter text-balance md:text-5xl">
        {page.title}
      </h1>
      <p className="text-muted-foreground mt-4 max-w-2xl text-lg">
        {page.description}
      </p>
      <ComponentPreview
        name={page.demo}
        compact
        className="mt-6 mb-10 motion-reduce:[&_[data-current-value]]:animate-none! motion-reduce:[&_circle]:transition-none!"
      />
      {"choices" in page ? (
        <>
          <h2 className="text-2xl font-semibold tracking-tight">
            Choose a component
          </h2>
          <dl className="mt-3 divide-y">
            {page.choices.map(([slug, guidance]) => (
              <div
                key={slug}
                className="grid gap-2 py-4 md:grid-cols-[1fr_2fr]"
              >
                <dt>
                  <ComponentLink slug={slug} />
                </dt>
                <dd className="text-muted-foreground leading-7">{guidance}</dd>
              </div>
            ))}
          </dl>
          <ExampleLinks
            title="Related examples"
            items={page.related.map(getExample)}
          />
        </>
      ) : (
        <>
          <section className="max-w-3xl">
            <h2 className="text-2xl font-semibold tracking-tight">
              How it works
            </h2>
            <p className="mt-3 leading-7">{page.how}</p>
            <p className="mt-3 leading-7">{page.adapt}</p>
            <Installation demo={page.demo} />
          </section>
          <ExampleLinks
            title="Related collections"
            items={collections.filter((collection) =>
              collection.related.includes(page.slug)
            )}
          />
        </>
      )}
    </article>
  )
}
