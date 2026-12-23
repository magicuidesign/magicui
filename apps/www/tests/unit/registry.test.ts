import assert from "node:assert/strict"
import { it } from "node:test"

import { fixImport, getRegistryItem } from "@/lib/registry"
import { registry } from "@/registry/index"

it("rewrites each repo import to the path that shadcn add installs", () => {
  const rewrites = {
    "@/registry/magicui/marquee": "@/components/ui/marquee",
    "@/registry/example/marquee-demo": "@/components/marquee-demo",
    "@/registry/new-york/ui/button": "@/components/ui/button",
    "@/registry/new-york/hooks/use-toast": "@/hooks/use-toast",
    "@/lib/utils": "@/lib/utils",
    "motion/react": "motion/react",
  }
  for (const [from, to] of Object.entries(rewrites)) {
    assert.equal(fixImport(`import x from "${from}"`), `import x from "${to}"`)
  }
})

it("gives source without repo paths for every item with files", async () => {
  const names = registry.items
    .filter((item) => item.files?.length)
    .map((item) => item.name)
  for (const name of names) {
    const item = await getRegistryItem(name)
    assert.ok(item?.files?.length, `${name} has no source`)
    for (const file of item.files) {
      assert.ok(file.content, `${name} is empty`)
      assert.doesNotMatch(file.content, /@\/registry\//, name)
    }
  }
})

it("returns null for an unknown item", async () => {
  assert.equal(await getRegistryItem("does-not-exist"), null)
})

it("shows the path where each component is installed", () => {
  const files = registry.items
    .filter((item) => item.type === "registry:ui")
    .flatMap((item) => item.files ?? [])
  for (const file of files) {
    const source = file.path.replace(/\.tsx?$/, "")
    const installed = file.target ?? `components/ui/${source.split("/").at(-1)}`
    assert.equal(
      fixImport(`import x from "@/registry/${source}"`),
      `import x from "@/${installed.replace(/\.tsx?$/, "")}"`
    )
  }
})
