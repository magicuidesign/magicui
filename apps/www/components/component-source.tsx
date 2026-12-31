import fs from "node:fs/promises"
import path from "node:path"
import * as React from "react"

import type { Event } from "@/lib/events"
import { highlightCode } from "@/lib/highlight-code"
import { getRegistryItem } from "@/lib/registry"
import { cn } from "@/lib/utils"
import { CodeCollapsibleWrapper } from "@/components/code-collapsible-wrapper"
import { CopyButton } from "@/components/copy-button"
import { getIconForLanguageExtension } from "@/components/icons"

export async function ComponentSource({
  name,
  src,
  language,
  collapsible = true,
  event = "copy_source_code",
  className,
}: React.ComponentProps<"div"> & {
  name?: string
  src?: string
  language?: string
  collapsible?: boolean
  event?: Event["name"]
}) {
  const resolvedTitle = name
    ? `components/ui/${name}.tsx`
    : src
      ? src
      : undefined

  if (!name && !src) {
    return null
  }

  let code: string | undefined

  if (name) {
    const item = await getRegistryItem(name)
    code = item?.files?.[0]?.content
  }

  if (src) {
    const file = await fs.readFile(path.join(process.cwd(), src), "utf-8")
    code = file
  }

  if (!code) {
    return null
  }

  const lang = language ?? resolvedTitle?.split(".").pop() ?? "tsx"
  const highlightedCode = await highlightCode(code, lang)
  const copyEvent = { name: event, properties: name ? { name } : undefined }

  if (!collapsible) {
    return (
      <ComponentCode
        code={code}
        copyEvent={copyEvent}
        highlightedCode={highlightedCode}
        language={lang}
        title={resolvedTitle}
      />
    )
  }

  return (
    <CodeCollapsibleWrapper className={className}>
      <ComponentCode
        code={code}
        copyEvent={copyEvent}
        highlightedCode={highlightedCode}
        language={lang}
        title={resolvedTitle}
      />
    </CodeCollapsibleWrapper>
  )
}

function ComponentCode({
  code,
  copyEvent,
  highlightedCode,
  language,
  title,
}: {
  code: string
  copyEvent: Event
  highlightedCode: string
  language: string
  title: string | undefined
}) {
  return (
    <figure data-rehype-pretty-code-figure="" className="h-full">
      {title && (
        <figcaption
          data-rehype-pretty-code-title=""
          className="text-code-foreground [&_svg]:text-code-foreground flex items-center gap-2 [&_svg]:size-4 [&_svg]:opacity-70"
          data-language={language}
        >
          {getIconForLanguageExtension(language)}
          {title}
        </figcaption>
      )}
      <CopyButton
        value={code}
        event={copyEvent}
        className={cn(!title && "top-1.5")}
      />
      <div
        dangerouslySetInnerHTML={{ __html: highlightedCode }}
        className="h-full"
      />
    </figure>
  )
}
