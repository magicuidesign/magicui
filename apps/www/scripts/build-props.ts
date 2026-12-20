import { readdir, readFile, writeFile } from "node:fs/promises"
import path from "node:path"
import ts from "typescript"

import { propTableReferences, type PropCatalog } from "../lib/prop-reference"
import { extractProps } from "./extract-props"

const docsDir = "content/docs/components"
const output = "public/component-props.json"

export async function buildProps(mode: "write" | "check" = "write") {
  const docs = (await readdir(docsDir))
    .filter((file) => file.endsWith(".mdx") && file !== "index.mdx")
    .sort()
  const tables = await Promise.all(
    docs.map(async (doc) => {
      const text = await readFile(path.join(docsDir, doc), "utf8")
      const names = propTableReferences(text).map(({ name }) => name)
      if (!names.length) throw new Error(`Missing PropsTable in ${doc}`)
      return names
    })
  )
  const names = [...new Set(tables.flat())].sort()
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
  const references = names.map((name) => {
    const [slug, exportName, field] = name.split(".")
    return { name, file: `registry/magicui/${slug}.tsx`, exportName, field }
  })
  const program = ts.createProgram(
    [...new Set(references.map(({ file }) => file))],
    options
  )
  const catalog: PropCatalog = {}
  for (const { name, file, exportName, field } of references) {
    const source = program.getSourceFile(file)
    if (!source) throw new Error(`Missing component ${file}`)
    catalog[name] = extractProps(program, source, exportName, field)
  }
  const json = JSON.stringify(catalog, null, 2) + "\n"
  if (mode === "check") {
    if (json !== (await readFile(output, "utf8"))) {
      throw new Error(
        "Component props have changed. Run pnpm build:registry and commit the regenerated files."
      )
    }
  } else {
    await writeFile(output, json)
  }
  return catalog
}
