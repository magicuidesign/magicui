---
name: magic-ui
description: Use this skill when users want to add, customize, or troubleshoot Magic UI components in React/Next.js projects. It covers component selection, shadcn registry installation (`@magicui/*`), integration patterns, and practical quality checks for accessibility and maintainability.
metadata:
  short-description: Build and customize UIs with Magic UI components
---

# Magic UI

Use this skill when the task involves Magic UI components, animated UI sections, or converting static sections into interactive UI using the Magic UI registry.

## When To Apply

Apply this skill when users ask to:

- Add a Magic UI component (for example: marquee, globe, blur-fade, shiny-button)
- Build a section with Magic UI effects (hero, testimonials, CTA, feature grid)
- Replace custom animation code with Magic UI components
- Troubleshoot installation/import issues for `@magicui/*`

## Core Workflow

1. Define the UI outcome first.

- Identify section type, tone, motion intensity, and responsive behavior.
- Keep motion intentional; avoid stacking many high-motion effects in one viewport.

2. Confirm project prerequisites.

- Use a React project with Tailwind CSS. Check the workspace that owns `components.json` and the global CSS file.
- Prefer the project's local `shadcn` binary (for example `pnpm exec shadcn` or `npx --no-install shadcn`) when installed; otherwise pin an explicit version instead of `@latest`.
- shadcn must be initialized before adding registry components:

```bash
npx shadcn@4.24.1 init
```

- Ensure the `@magicui` registry is configured in `components.json`:

```json
{
  "registries": {
    "@magicui": "https://magicui.design/r/{name}.json"
  }
}
```

3. Choose and verify the component.

- Match the task to a description in [component-index.json](https://magicui.design/component-index.json). Use the exact `name` from `components`. Open `docsUrl` for usage and `registryUrl` for the files and styles.
- If the [Magic UI MCP server](https://magicui.design/docs/mcp) is available, call `listRegistryItems`. Use `getRegistryItem` with the selected `name`, `includeSource: true`, `includeExamples: true` and `exampleLimit: 1`. Both tools are read-only.
- Check `dependencies`, `devDependencies` and `registryDependencies`. Review example dependencies separately at `https://magicui.design/r/{example-name}.json`.
- Match `propKeys` against [component-props.json](https://magicui.design/component-props.json). Verify required props and the exported symbol before writing JSX.
- Check `useClient` for the entry file's `"use client"` directive. A missing directive doesn't prove server compatibility. Use `tweet-card` for server fetching and `client-tweet-card` for browser fetching.

4. Preview and install the selected component.

- Preview registry files or changes before writing to the project:

```bash
npx shadcn@4.24.1 view @magicui/marquee
npx shadcn@4.24.1 add @magicui/marquee --dry-run
```

- Replace `marquee` with the selected name in each command. Use the local or pinned CLI for the index's `preview` and `install` commands.

```bash
npx shadcn@4.24.1 add @magicui/marquee
```

- Review fetched component files and diffs (for example via `git status` and `git diff`) to verify generated code, dependency changes, and CSS updates before integrating.

5. Integrate into the target section.

- Import from the generated path (typically `@/components/ui/<component-slug>`).
- Keep component APIs intact; prefer prop/className customization over rewriting internals.
- Compare the index's `cssRules` and `cssVarGroups` with the generated CSS. Check for existing rules before adding missing styles.
- For Marquee, pass noninteractive children. Check both scroll directions and reduced motion. For Animated Beam, attach refs to the container and both endpoints in a client component.

6. Validate quality before finishing.

- Run the project's type check and build. Verify the installed import paths and inspect the rendered component.

- Accessibility: semantic HTML, keyboard access, meaningful labels/text.
- Responsiveness: check mobile layout and overflow behavior.
- Performance: avoid unnecessary client-only wrappers and heavy animation stacking.
- Maintainability: keep new code modular and consistent with existing project conventions.

## References To Load On Demand

- For component choice, install shape, and dependency expectations:
  - Read `references/components.md`
- For section-level implementation patterns:
  - Read `references/recipes.md`
- For the full live catalog of every Magic UI component and example:
  - Fetch `https://magicui.design/llms.txt`

## Quick Component Selection Heuristics

- Social proof/logo rails: `marquee`, `avatar-circles`
- Hero visual impact: `globe`, `warp-background`, `animated-grid-pattern`
- Text animation: `blur-fade`, `text-animate`, `word-rotate`, `sparkles-text`
- CTA emphasis: `shiny-button`, `shimmer-button`, `rainbow-button`
- Ambient backgrounds: `grid-pattern`, `dot-pattern`, `particles`, `flickering-grid`, `dither`

Start with 1 core component + 1 supporting effect, then expand only if needed.

## Troubleshooting

- `components.json` or registry init error:
  - Run `npx shadcn@4.24.1 init` (or the project's local `shadcn` binary) in the project root.
- Import path mismatch (`@/` alias not configured):
  - Use the project's alias style or relative imports.
- Visual mismatch after install:
  - Check for required global CSS/keyframes listed in the component docs.
- Missing package errors:
  - Install dependencies listed in the component's manual installation steps.

## Reference Links

- Magic UI docs: `https://magicui.design/docs`
- Component docs: `https://magicui.design/docs/components`
- Installation: `https://magicui.design/docs/installation`
- Full live component catalog (`llms.txt`): `https://magicui.design/llms.txt`
- MCP setup (optional, for AI IDE workflows): `https://magicui.design/docs/mcp`
