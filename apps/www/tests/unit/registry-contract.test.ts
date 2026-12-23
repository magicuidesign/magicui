import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { isBuiltin } from "node:module"
import path from "node:path"
import { describe, it } from "node:test"
import ts from "typescript-api"

import { registry } from "@/registry/index"

const registryDir = path.join(import.meta.dirname, "../../registry")
const items = new Map(registry.items.map((item) => [item.name, item]))
const magicui = "@magicui/"

// A project that can run `shadcn add` already has these.
const provided = new Set(["react", "react-dom", "next"])

const installable = registry.items.filter((item) => item.files?.length)

function importsOf(file: string) {
  const source = readFileSync(path.join(registryDir, file), "utf8")
  return ts.preProcessFile(source).importedFiles.map((entry) => entry.fileName)
}

function packageOf(specifier: string) {
  const parts = specifier.split("/")
  return parts.slice(0, specifier.startsWith("@") ? 2 : 1).join("/")
}

/** Names that `shadcn add` installs with the item, including the item. */
function installedWith(name: string, seen = new Set<string>()) {
  if (seen.has(name)) return seen
  seen.add(name)
  for (const dependency of items.get(name)?.registryDependencies ?? []) {
    if (dependency.startsWith(magicui)) {
      installedWith(dependency.slice(magicui.length), seen)
    }
  }
  return seen
}

function missingPackages(name: string) {
  const declared = new Set(
    [...installedWith(name)].flatMap((installed) =>
      (items.get(installed)?.dependencies ?? []).map((dependency) =>
        dependency.replace(/(?<=.)@[^/]*$/, "")
      )
    )
  )
  return (items.get(name)?.files ?? [])
    .flatMap((file) => importsOf(file.path))
    .filter(
      (specifier) => !/^(@\/|\.)/.test(specifier) && !isBuiltin(specifier)
    )
    .map(packageOf)
    .filter((name) => !provided.has(name) && !declared.has(name))
}

function missingRegistryItems(name: string) {
  const installed = installedWith(name)
  const direct = items.get(name)?.registryDependencies ?? []
  return (items.get(name)?.files ?? [])
    .flatMap((file) => importsOf(file.path))
    .filter((specifier) => {
      const own = /^@\/registry\/(?:magicui|example)\/(.+)$/.exec(specifier)
      if (own) return !installed.has(own[1])
      const shadcn = /^@\/components\/ui\/(.+)$/.exec(specifier)
      if (shadcn) return !direct.includes(shadcn[1])
      return specifier.startsWith("@/") && specifier !== "@/lib/utils"
    })
}

describe("an item that a user installs with shadcn add", () => {
  for (const { name } of installable) {
    it(`${name} declares everything that it imports`, () => {
      assert.deepEqual(
        {
          dependencies: missingPackages(name),
          registryDependencies: missingRegistryItems(name),
        },
        { dependencies: [], registryDependencies: [] }
      )
    })
  }
})
