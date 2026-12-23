import { existsSync } from "node:fs"
import { readdir, readFile, writeFile } from "node:fs/promises"
import path from "node:path"
import ts from "typescript-api"

import {
  primaryExport,
  propTableReferences,
  type PropCatalog,
} from "../lib/prop-reference"
import { extractProps } from "./extract-props"

const docsDir = "content/docs/components"
const output = "public/component-props.json"

async function readReferences() {
  const docs = (await readdir(docsDir))
    .filter((file) => file.endsWith(".mdx") && file !== "index.mdx")
    .sort()
  const tables = await Promise.all(
    docs.map(async (doc) => {
      const text = await readFile(path.join(docsDir, doc), "utf8")
      const slug = path.basename(doc, ".mdx")
      const names = propTableReferences(text, slug).map(({ name }) => name)
      if (!names.length) throw new Error(`Missing PropsTable in ${doc}`)
      if (new Set(names).size !== names.length) {
        throw new Error(`Duplicate PropsTable in ${doc}`)
      }
      if (names.length > 1 && names.includes(slug)) {
        throw new Error(`Name each PropsTable in ${doc}`)
      }
      return names
    })
  )
  return [...new Set(tables.flat())].map((name) => {
    const [slug, exportName, field] = name.split(".")
    return { slug, file: `registry/magicui/${slug}.tsx`, exportName, field }
  })
}

function compilerOptions() {
  const config = ts.readConfigFile("tsconfig.json", ts.sys.readFile)
  if (config.error) {
    throw new Error(
      ts.flattenDiagnosticMessageText(config.error.messageText, "\n")
    )
  }
  const { options, errors } = ts.convertCompilerOptionsFromJson(
    config.config.compilerOptions,
    process.cwd()
  )
  for (const error of errors) {
    throw new Error(ts.flattenDiagnosticMessageText(error.messageText, "\n"))
  }
  return options
}

export async function buildProps(): Promise<PropCatalog> {
  const references = await readReferences()
  const program = ts.createProgram(
    [...new Set(references.map(({ file }) => file))],
    compilerOptions()
  )
  const checker = program.getTypeChecker()
  const catalog: PropCatalog = {}
  const missing: string[] = []
  for (const { slug, file, exportName, field } of references) {
    const source = program.getSourceFile(file)
    if (!source) throw new Error(`Missing component ${file}`)
    const moduleSymbol = checker.getSymbolAtLocation(source)
    if (!moduleSymbol) throw new Error(`Missing exports in ${file}`)
    const exports = checker.getExportsOfModule(moduleSymbol)
    const name =
      exportName ??
      primaryExport(
        slug,
        exports.map((entry) => entry.name)
      )
    const entry = exports.find((item) => item.name === name)
    if (!entry) throw new Error(`Unknown export ${name} in ${file}`)
    const key = [slug, name, field].filter(Boolean).join(".")
    const rows = extractProps(program, source, entry, field)
    catalog[key] = rows
    for (const row of rows) {
      if (!row.description) missing.push(`${key}.${row.name}`)
    }
  }
  if (missing.length) {
    throw new Error(`Add JSDoc for these props:\n${missing.join("\n")}`)
  }
  const sorted = Object.fromEntries(
    Object.keys(catalog)
      .sort()
      .map((key) => [key, catalog[key]] as const)
  )
  const json = JSON.stringify(sorted, null, 2) + "\n"
  if (!existsSync(output) || json !== (await readFile(output, "utf8"))) {
    await writeFile(output, json)
  }
  return sorted
}
