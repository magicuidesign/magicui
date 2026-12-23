# Magic UI

Magic UI is an open source shadcn registry of animated React components, and the docs site that serves it. Users copy the component source into their own apps, so each file must work outside this repo.

pnpm 9 workspace with one app, `apps/www`: Next.js 16, React 19, Tailwind CSS 4, Motion, Fumadocs. Node 22.

## Layout

Paths are relative to `apps/www`.

| Path                                                       | Contents                                                                                          |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `registry/magicui/<name>.tsx`                              | Components that users install                                                                     |
| `registry/example/*.tsx`                                   | Demos. Each file needs a default export                                                           |
| `registry/registry-ui.ts`, `registry/registry-examples.ts` | Registry entries: packages, files, CSS                                                            |
| `content/docs/components/<name>.mdx`                       | Docs pages                                                                                        |
| `config/docs.ts`                                           | Sidebar                                                                                           |
| `components/`, `app/`, `lib/`                              | The docs site. Registry files import only `@/components/ui/*` and `@/lib/utils` from here         |
| `tests/unit/`, `tests/browser/`                            | Unit tests with `node:test`, browser tests with Playwright                                        |
| `scripts/`                                                 | Build scripts. The type checker covers them, but no test runs all of them, so run what you change |

`skills/magic-ui` at the repo root is a public skill for people who use Magic UI. It isn't guidance for this repo.

## Commands

Run these from the repo root.

| Command                                         | What it proves or does                                                                                                                                                          |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm --filter=www dev`                         | Serves the site. Open one demo alone at `/preview/<example-name>`                                                                                                               |
| `pnpm new:component <name> "<sidebar section>"` | Creates a component, demo, docs page and registry entries                                                                                                                       |
| `pnpm build:registry`                           | Regenerates all registry output. Run it after any edit in `registry/` or `config/site.ts`                                                                                       |
| `pnpm check`                                    | Runs every check from `pnpm lint` to `pnpm test` below. Takes seconds, so run it often                                                                                          |
| `pnpm lint`                                     | Oxlint finds no errors. `pnpm lint:fix` fixes what it can                                                                                                                       |
| `pnpm format:check`                             | Oxfmt formatting is correct. `pnpm format:fix` applies it                                                                                                                       |
| `pnpm typecheck`                                | Types are correct                                                                                                                                                               |
| `pnpm registry-deps:check`                      | Examples declare the `@magicui/*` items they import                                                                                                                             |
| `pnpm check:dead-code`                          | Fallow finds no unused files or packages. Unused exports are warnings                                                                                                           |
| `pnpm check:react`                              | React Doctor finds no errors. Read its warnings for the files you changed                                                                                                       |
| `pnpm test`                                     | Each registry item declares its imports and has a docs page and sidebar link. Scripts work                                                                                      |
| `pnpm build`                                    | The production build passes. Slow, so run it last                                                                                                                               |
| `pnpm test:browser`                             | Each example draws, logs no error and starts on screen. Run `pnpm build` first. Install the browser once with `pnpm --filter=www exec playwright install --only-shell chromium` |

## Generated files

Never edit these by hand. Change the source, run `pnpm build:registry`, and commit the output with your change. CI fails if they are stale.

- `registry.json`, `apps/www/registry.json`, `apps/www/public/registry.json`
- `apps/www/registry/__index__.tsx`
- `apps/www/public/r/`
- `apps/www/public/component-props.json`, `apps/www/public/llms.txt`, `apps/www/public/llms-full.txt`

If they conflict in a merge, take either side and rebuild.

## Component rules

These are the mistakes that keep coming back.

- **Reduced motion:** stop loops and large movement. Keep the content visible and keep text changing. Prefer `motion-reduce:` classes for CSS and `MotionConfig reducedMotion="user"` or `useReducedMotion()` for Motion. Canvas and WebGL loops need their own check.
- **IntersectionObserver:** read the last entry, `entries.at(-1)`. The browser can queue several, and the first one is stale.
- **Idle cost:** stop frame loops off screen and in hidden tabs. Clean up every listener, observer, timer and frame.
- **Rendering:** no `window`, `Math.random()` or `Date.now()` during render. Effects must survive the React Strict Mode double run.
- **Accessibility:** put `aria-hidden="true"` and `pointer-events-none` on decorative layers. Hide duplicated content. Give controls a real `button` with `type="button"`, a name and a visible focus style.
- **API:** accept `className` and pass other props to the root element. Call the user's event handlers as well as your own. Renaming or removing a prop is a breaking change.
- **Text:** split text by code point or grapheme, never by UTF-16 unit.
- **Props:** document each prop in JSDoc. The docs tables come from it, and the build fails without it.
- **Packages:** import `motion/react`, never `framer-motion`. Use `import type` for types. Add a package only when the platform can't do the job.
- **CSS:** a custom animation needs `cssVars` and `css` in `registry-ui.ts` and the same CSS in the manual steps of the docs page.

## Next.js

This version is newer than most training data. Before you change routing, caching, config or metadata, search `apps/www/node_modules/next/dist/docs/llms.txt` and read the page it lists.

## Done means

1. `pnpm build:registry` leaves no uncommitted changes.
2. `pnpm check` passes.
3. You watched the changed demo in a browser: light, dark, narrow, and with reduced motion.
4. `pnpm build` and `pnpm test:browser` pass for a change in `registry/`.
5. A bug fix has a test that fails without the fix, when a test can show the bug.

## Pull requests

- Use Conventional Commits for commits and the PR title: `fix(marquee): pause on focus`.
- Change one component or one concern per PR. Add no unrelated fixes.
- Fill in `.github/PULL_REQUEST_TEMPLATE.md`. Add before and after media for visible changes.
- See [CONTRIBUTING.md](CONTRIBUTING.md) for the full steps to add a component.
