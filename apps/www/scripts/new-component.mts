/**
 * Writes the files for a new component:
 *   pnpm new:component light-beam "Special Effects"
 * The section is a sidebar group in config/docs.ts. It defaults to "Components".
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { parseArgs } from "node:util"

const KEBAB_CASE = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/

function fail(message: string): never {
  console.error(message)
  process.exit(1)
}

const { positionals } = parseArgs({ allowPositionals: true })
const [name, section = "Components"] = positionals
if (!name || !KEBAB_CASE.test(name)) {
  fail("Usage: pnpm new:component <kebab-case-name> [sidebar section]")
}

const words = name
  .split("-")
  .map((word) => word[0].toUpperCase() + word.slice(1))
const title = words.join(" ")
const Component = words.join("")
const date = new Date().toISOString().slice(0, 10)

const component = `import * as React from "react"

import { cn } from "@/lib/utils"

export interface ${Component}Props extends React.ComponentPropsWithoutRef<"div"> {
  /** Duration of one loop in seconds. */
  duration?: number
}

export function ${Component}({
  duration = 4,
  className,
  style,
  ...props
}: ${Component}Props) {
  return (
    <div
      className={cn("motion-reduce:animate-none", className)}
      style={{ "--duration": \`\${duration}s\`, ...style } as React.CSSProperties}
      {...props}
    />
  )
}
`

const demo = `import { ${Component} } from "@/registry/magicui/${name}"

export default function ${Component}Demo() {
  return <${Component}>${title}</${Component}>
}
`

const page = `---
title: ${title}
date: ${date}
description: TODO
author: magicui
published: true
---

<ComponentPreview name="${name}-demo" />

## Installation

<Tabs defaultValue="cli">

<TabsList>
  <TabsTrigger value="cli">CLI</TabsTrigger>
  <TabsTrigger value="manual">Manual</TabsTrigger>
</TabsList>
<TabsContent value="cli">

\`\`\`bash
npx shadcn@latest add @magicui/${name}
\`\`\`

</TabsContent>

<TabsContent value="manual">

<Steps>

<InstallDependencies />

<Step>Copy and paste the following code into your project.</Step>

<ComponentSource name="${name}" />

<Step>Update the import paths to match your project setup.</Step>

</Steps>

</TabsContent>

</Tabs>

## Usage

\`\`\`tsx showLineNumbers
import { ${Component} } from "@/components/ui/${name}"
\`\`\`

\`\`\`tsx showLineNumbers
<${Component} />
\`\`\`

## Props

<PropsTable />
`

const uiItem = `  {
    name: "${name}",
    type: "registry:ui",
    title: "${title}",
    description: "TODO",
    files: [
      {
        path: "magicui/${name}.tsx",
        type: "registry:ui",
      },
    ],
  },
]
`

const exampleItem = `  {
    name: "${name}-demo",
    type: "registry:example",
    title: "${title} Demo",
    description: "TODO",
    registryDependencies: ["@magicui/${name}"],
    files: [
      {
        path: "example/${name}-demo.tsx",
        type: "registry:example",
      },
    ],
  },
]
`

const navItem = `        {
          title: "${title}",
          href: \`/docs/components/${name}\`,
          items: [],
          label: "New",
        },
`

function appendItem(file: string, item: string) {
  const text = readFileSync(file, "utf8")
  if (!text.endsWith("\n]\n")) fail(`${file} must end with the items array`)
  return text.slice(0, -2) + item
}

function appendNavItem(file: string) {
  const text = readFileSync(file, "utf8")
  const sidebar = text.indexOf("sidebarNav: [")
  const start = text.indexOf(`\n      title: "${section}",\n`, sidebar)
  const end = text.indexOf("\n      ],\n", start)
  if (sidebar < 0 || start < 0 || end < 0) {
    fail(`No sidebar section "${section}" in ${file}`)
  }
  return text.slice(0, end + 1) + navItem + text.slice(end + 1)
}

const created = {
  [`registry/magicui/${name}.tsx`]: component,
  [`registry/example/${name}-demo.tsx`]: demo,
  [`content/docs/components/${name}.mdx`]: page,
}
for (const file of Object.keys(created)) {
  if (existsSync(file)) fail(`${file} already exists`)
}

// Compute every edit before the first write, so a failure leaves no partial files.
const files = {
  ...created,
  "registry/registry-ui.ts": appendItem("registry/registry-ui.ts", uiItem),
  "registry/registry-examples.ts": appendItem(
    "registry/registry-examples.ts",
    exampleItem
  ),
  "config/docs.ts": appendNavItem("config/docs.ts"),
}
for (const [file, text] of Object.entries(files)) {
  writeFileSync(file, text)
  console.log(`apps/www/${file}`)
}
console.log("\nReplace each TODO, then run pnpm build:registry and pnpm check.")
