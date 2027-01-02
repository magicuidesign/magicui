import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { isBuiltin } from "node:module"
import path from "node:path"
import { it } from "node:test"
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

it("registers every @magicui dependency that shadcn add requests", () => {
  for (const item of registry.items) {
    for (const dependency of item.registryDependencies ?? []) {
      if (!dependency.startsWith(magicui)) continue
      assert.ok(
        items.has(dependency.slice(magicui.length)),
        `${item.name} depends on unknown registry item ${dependency}`
      )
    }
  }
})

it("installs box shadows for both Pulsating Button animations", () => {
  const css = items.get("pulsating-button")?.css
  const frames = {
    "@keyframes pulse": ["0%, 100%", "50%"],
    "@keyframes pulse-ripple": ["0%", "100%"],
  }
  for (const [animation, steps] of Object.entries(frames)) {
    for (const step of steps) {
      assert.ok(
        css?.[animation]?.[step]?.["box-shadow"],
        `Missing box-shadow in ${animation} at ${step}`
      )
    }
  }
})

it("declares everything that each item imports", () => {
  const undeclared = installable
    .map(({ name }) => ({
      name,
      missing: [...missingPackages(name), ...missingRegistryItems(name)],
    }))
    .filter(({ missing }) => missing.length > 0)
  assert.deepEqual(undeclared, [])
})

it("publishes each item's npm dependencies for shadcn add", () => {
  for (const item of installable) {
    const file = path.join(registryDir, "../public/r", `${item.name}.json`)
    const published = JSON.parse(readFileSync(file, "utf8"))
    assert.deepEqual(
      new Set(published.dependencies),
      new Set(item.dependencies),
      item.name
    )
  }
})
