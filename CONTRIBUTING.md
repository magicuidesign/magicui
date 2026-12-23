# Contributing to MagicUI

Thank you for your interest in contributing to MagicUI! We appreciate your support and look forward to your contributions. This guide will help you understand the directory structure and provide detailed instructions on how to add a new component to MagicUI.

One command creates the files for a new component. You write the effect, a demo and a short docs page. `pnpm build:registry` generates the rest.

Paths in this guide start at the repo root. The app is in `apps/www`.

Once done, open a pull request from your forked repo to the main repo [here](https://github.com/magicuidesign/magicui/compare).

## Getting Started

### Fork and Clone the Repository

1. **Fork this repository**  
   Click [here](https://github.com/magicuidesign/magicui/fork) to fork the repository.

2. **Clone your forked repository to your local machine**

   ```bash
   git clone https://github.com/<YOUR_USERNAME>/magicui.git
   ```

3. **Navigate to the project directory**

   ```bash
   cd magicui
   ```

4. **Create a new branch for your changes**

   ```bash
   git checkout -b my-new-branch
   ```

5. **Install dependencies**

   Requires Node 22 (see `.nvmrc`) and pnpm 11.

   ```bash
   pnpm i
   ```

6. **Create a `.env.local` file** (optional)

   Next.js reads it from `apps/www`, not from the repo root. Without it, absolute links point at the live site.

   ```bash
   cp apps/www/.env.example apps/www/.env.local
   ```

7. **Run the project**
   ```bash
   pnpm dev
   ```

## Adding a New Component

Run the scaffold from the repo root. Give a kebab-case name and a sidebar section from `apps/www/config/docs.ts`:

```bash
pnpm new:component example-component "Special Effects"
```

It creates three files and adds an entry to three more:

| File                                                     | Purpose                          |
| -------------------------------------------------------- | -------------------------------- |
| `apps/www/registry/magicui/example-component.tsx`        | The component that users install |
| `apps/www/registry/example/example-component-demo.tsx`   | The demo on the docs page        |
| `apps/www/content/docs/components/example-component.mdx` | The docs page                    |
| `apps/www/registry/registry-ui.ts`                       | Registry entry for the component |
| `apps/www/registry/registry-examples.ts`                 | Registry entry for the demo      |
| `apps/www/config/docs.ts`                                | Sidebar link                     |

Replace each `TODO`, then follow the steps below.

### 1. Write the component

```tsx
import * as React from "react"

import { cn } from "@/lib/utils"

export interface ExampleComponentProps extends React.ComponentPropsWithoutRef<"div"> {
  /** Text color for the message. */
  color?: string
}

export function ExampleComponent({
  color = "blue",
  className,
  style,
  ...props
}: ExampleComponentProps) {
  return (
    <div
      className={cn("text-sm", className)}
      style={{ color, ...style }}
      {...props}
    >
      This is your component.
    </div>
  )
}
```

- Add `"use client"` only when the component uses state, effects, refs or event handlers.
- Stop looping and large movement when the user prefers reduced motion. Keep the content visible.
- Give decorative layers `aria-hidden="true"` and `pointer-events-none`.

### 2. Write the demo

The demo needs a default export. Import the component from `@/registry/magicui/`:

```tsx
import { ExampleComponent } from "@/registry/magicui/example-component"

export default function ExampleComponentDemo() {
  return <ExampleComponent />
}
```

### 3. Check it in the browser

Run `pnpm build:registry` once so the docs site knows the new demo. Then run `pnpm dev` and open `http://localhost:3000/docs/components/example-component`.

### 4. Write the docs page

The scaffold includes `<InstallDependencies />` in the Manual tab. It uses the page slug to look up `dependencies` and `registryDependencies` in `registry-ui.ts`. Keep the tag even when the component has no dependencies. It renders nothing in that case. Add any CSS steps below the source.

````md
---
title: Example Component
date: 2024-06-01
description: Example component for Magic UI
author: magicui
published: true
---

<ComponentPreview name="example-component-demo" />

## Installation

<Tabs defaultValue="cli">

<TabsList>
  <TabsTrigger value="cli">CLI</TabsTrigger>
  <TabsTrigger value="manual">Manual</TabsTrigger>
</TabsList>
<TabsContent value="cli">

```bash
npx shadcn@latest add @magicui/example-component
```

</TabsContent>

<TabsContent value="manual">

<Steps>

<InstallDependencies />

<Step>Copy and paste the following code into your project.</Step>

<ComponentSource name="example-component" />

<Step>Update the import paths to match your project setup.</Step>

<Step>Add the required CSS animations</Step>

<Step>Add the following animations to your global CSS file</Step>

```css title="app/globals.css" showLineNumbers {2, 4-11}
@theme inline {
  --animate-example: example var(--duration) infinite linear;

  @keyframes example {
    from {
      transform: translateX(0);
    }
    to {
      transform: translateX(-100%);
    }
  }
}
```

</Steps>

</TabsContent>

</Tabs>

## Props

<PropsTable />
````

Use `<PropsTable />` when the page name matches the component or the file has a default export. For multiple tables, name each export, for example `<PropsTable name="bento-grid.BentoCard" />`. Put each tag on its own line with blank lines around it.

Describe each prop in JSDoc. The registry build fails if a prop has no description. For inherited props, add `@param props.width - Width of the pattern tile.` above the component. The build reads types and destructured defaults from TypeScript. Use `@default` for a fallback inside the component body. Run `pnpm dev` from the repo root to refresh tables as you edit.

### 5. Complete the registry entries

The `path` values start at `apps/www/registry`. Don't add a `registry/` prefix. In `apps/www/registry/registry-ui.ts`:

```typescript
{
  name: "example-component",
  type: "registry:ui",
  title: "Example Component",
  description: "One sentence that says what the component does.",
  // npm packages that the file imports
  dependencies: ["motion"],
  // other components that the file imports
  registryDependencies: ["button", "@magicui/marquee"],
  files: [
    {
      path: "magicui/example-component.tsx",
      type: "registry:ui",
    },
  ],
  // the same CSS as the manual steps on the docs page
  cssVars: {
    theme: {
      "animate-example": "example var(--duration) infinite linear",
    },
  },
  css: {
    "@keyframes example": {
      from: { transform: "translateX(0)" },
      to: { transform: "translateX(-100%)" },
    },
  },
}
```

Leave out the fields that your component doesn't need. `pnpm test` finds missing packages, components, docs pages and sidebar links. `pnpm build:registry` adds missing `@magicui/*` entries to examples.

### 6. Build registry

```bash
pnpm build:registry
```

This regenerates the root `registry.json` and these paths in `apps/www`: `registry.json`, `registry/__index__.tsx`, `public/registry.json`, `public/r`, `public/component-props.json`, `public/llms.txt` and `public/llms-full.txt`. Don't edit them by hand. **Commit the generated files together with your component.** CI checks that they are up to date.

## Adding to the showcase

### 1. Create your showcase as a MDX file

Create your showcase in `apps/www/content/showcase/website-name.mdx`

```mdx
---
title: website-name.com
description: Website description
image: /showcase/website-name.png
href: https://website-name.com
featured: true
affiliation: YC S25, raised $10M
---
```

### 2. Create an image

Upload an image of your site to `apps/www/public/showcase/website-name.png`

## Before Opening a Pull Request

Running the checks below locally first saves you a round trip with CI:

1. **Run all checks**

   ```bash
   pnpm check
   ```

   This runs `lint`, `typecheck`, `format:check`, `registry-deps:check`, `check:dead-code`, `check:react` and `test`. CI also runs the production build, opens every example in a browser when the registry changes, and checks that generated files are current. Fix most issues with:

   ```bash
   pnpm lint:fix
   pnpm format:fix
   pnpm registry-deps:fix
   ```

   Note: `registry-deps:fix` updates `registry/registry-examples.ts`, so run `pnpm build:registry` afterwards to regenerate the artifacts.

2. **Build the registry and commit the generated files** (see "6. Build registry" above) if you changed anything under `registry/` or `config/site.ts`.

3. **Make sure the production build passes**

   ```bash
   pnpm build
   ```

   CI runs this too. It is the slowest gate.

4. **Use Conventional Commits** (enforced by local git hooks, not by CI)

   Commit messages are validated by [commitlint](https://commitlint.js.org/) (e.g., `feat(marquee): add reverse prop`, `fix(globe): prevent crash on resize`). Use the same format for your PR title.

> [!NOTE]
> `pnpm i` installs the git hooks with lefthook. If a commit runs no hooks, run `pnpm exec lefthook install`. The hooks fix staged files, rebuild the registry files when you commit a component, its docs or `config/site.ts`, and run `typecheck` on push. They do not run the other checks or the production build.

## Ask for Help

For any help or questions, please open a new GitHub issue.
