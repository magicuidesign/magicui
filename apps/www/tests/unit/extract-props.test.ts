import assert from "node:assert/strict"
import { it } from "node:test"
import { extractProps } from "@/scripts/extract-props"
import ts from "typescript-api"

function propsOf(code: string, name: string) {
  const fileName = "component.ts"
  const options = { strict: true, noLib: true }
  const host = ts.createCompilerHost(options)
  const source = ts.createSourceFile(
    fileName,
    code,
    ts.ScriptTarget.ESNext,
    true
  )
  const program = ts.createProgram([fileName], options, {
    ...host,
    getSourceFile: (file) => (file === fileName ? source : undefined),
  })
  const checker = program.getTypeChecker()
  const moduleSymbol = checker.getSymbolAtLocation(source)
  assert.ok(moduleSymbol)
  const entry = checker
    .getExportsOfModule(moduleSymbol)
    .find((symbol) => symbol.name === name)
  assert.ok(entry)
  return extractProps(program, source, entry)
}

it("reads type, default and description of each prop", () => {
  const rows = propsOf(
    `const DEFAULT_SIZE = 24
     interface Props {
       /** Text to show. */
       label: string
       /** Size in pixels. */
       size?: number
       /** Side to use. */
       side?: "left" | "right"
     }
     export function Badge({ label, size = DEFAULT_SIZE, side = "left" }: Props) {}`,
    "Badge"
  )
  assert.deepEqual(rows, [
    {
      name: "label",
      type: "string",
      required: true,
      description: "Text to show.",
    },
    {
      name: "size",
      type: "number",
      required: false,
      description: "Size in pixels.",
      default: "24",
    },
    {
      name: "side",
      type: '"left" | "right"',
      required: false,
      description: "Side to use.",
      default: '"left"',
    },
  ])
})

it("says which variant of a union needs a prop", () => {
  const rows = propsOf(
    `type Props =
       | {
           mode: "link"
           /** Address. */
           href: string
         }
       | { mode: "button" }
     export function Action(props: Props) {}`,
    "Action"
  )
  const href = rows.find((row) => row.name === "href")
  assert.equal(href?.required, false)
  assert.equal(href?.description, 'Address. Required when `mode` is `"link"`.')
})

it("fails for a component without public props", () => {
  assert.throws(() => propsOf("export function Empty() {}", "Empty"))
})
