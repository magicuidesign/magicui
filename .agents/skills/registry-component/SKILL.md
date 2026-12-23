---
name: registry-component
description: Add or change a Magic UI registry component in this repo, from scaffold to browser check. Use when you edit apps/www/registry/magicui, apps/www/registry/example, registry-ui.ts, registry-examples.ts or a page in content/docs/components.
metadata:
  internal: true
---

# Add or change a registry component

`AGENTS.md` has the component rules. This skill has the order of work and the checks that catch what the tools miss.

## 1. Set up

- **New component:** run `pnpm new:component <name> "<sidebar section>"`, then replace each `TODO`.
- **Existing component:** list its users first with `rg "@/registry/magicui/<name>\"" apps/www/registry`. Reproduce the bug on `/preview/<name>-demo` before you edit.

## 2. Write it

- Read one component that uses the same technique before you start:
  - CSS animation: `shine-border.tsx`
  - Motion: `word-rotate.tsx`
  - Canvas: `flickering-grid.tsx` for its observer and cleanup
  - WebGL: `dither.tsx`
- Keep the component in one file. Users install that file alone.
- Keep each demo focused on one feature. Add an entry in `registry-examples.ts` and a `<ComponentPreview name="..." />` for each demo.

## 3. Build and check

```bash
pnpm build:registry
pnpm check
```

If `build:registry` fails, a wrong `path` in a registry entry is the usual cause. Paths start at `apps/www/registry`, with no `registry/` prefix.

## 4. Check it in a browser

Run `pnpm --filter=www dev`. Open `/preview/<example-name>` and the docs page.

| Check                                    | Failure it catches                                        |
| ---------------------------------------- | --------------------------------------------------------- |
| Reload 5 times                           | Effect that starts only sometimes                         |
| Emulate `prefers-reduced-motion: reduce` | Loop that ignores the setting, or content that disappears |
| Scroll it off screen and back            | Loop that never stops or never restarts                   |
| Hide the tab for 10 seconds, then return | Queued timers that fire together                          |
| Light and dark themes                    | Hard-coded colors                                         |
| 320 px wide                              | Horizontal overflow                                       |
| Tab through it                           | Missing focus style, or focus on hidden content           |
| Read the console                         | Hydration and key warnings                                |

Then run `pnpm build` and `pnpm test:browser`. The test opens every example once in light mode. Check dark mode and reduced motion yourself.

## 5. Finish

- Update the docs page when a prop, a default or the CSS changes.
- Rebuild after the last edit and commit the generated files.
- The gallery video on `/docs/components` is recorded by a maintainer. Don't add the component to `config/component-previews.ts` before its video exists.
