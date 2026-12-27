import assert from "node:assert/strict"
import { it } from "node:test"

import { packageManagerCommands } from "@/lib/package-manager"

it("uses install rather than add for an install with no package arguments", () => {
  assert.deepEqual(packageManagerCommands("npm install"), {
    __npm__: "npm install",
    __yarn__: "yarn install",
    __pnpm__: "pnpm install",
    __bun__: "bun install",
  })
})

it("preserves trailing whitespace in standalone install commands", () => {
  assert.deepEqual(packageManagerCommands("npm install\n"), {
    __npm__: "npm install\n",
    __yarn__: "yarn install\n",
    __pnpm__: "pnpm install\n",
    __bun__: "bun install\n",
  })
})

it("continues to use add for named package installs", () => {
  assert.deepEqual(packageManagerCommands("npm install -D tailwindcss"), {
    __npm__: "npm install -D tailwindcss",
    __yarn__: "yarn add -D tailwindcss",
    __pnpm__: "pnpm add -D tailwindcss",
    __bun__: "bun add -D tailwindcss",
  })
})

it("matches whole command tokens instead of unrelated prefixes", () => {
  for (const command of ["npm install-test", "npm run-script build", "npxfoo"]) {
    assert.equal(packageManagerCommands(command), undefined)
  }
})

it("preserves existing create, run and shadcn command conversions", () => {
  assert.equal(
    packageManagerCommands("npm create vite@latest")?.__pnpm__,
    "pnpm create vite@latest"
  )
  assert.equal(packageManagerCommands("npm run dev")?.__yarn__, "yarn dev")
  assert.equal(
    packageManagerCommands("npx shadcn@latest add @magicui/marquee")?.__yarn__,
    "yarn dlx shadcn@latest add @magicui/marquee"
  )
})
