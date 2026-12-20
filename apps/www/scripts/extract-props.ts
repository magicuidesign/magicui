import ts from "typescript"

import type { PropInfo } from "../lib/prop-reference"

const whitespace = /\s+/g
const optionalSuffix = / \| undefined$/
const backticks = /^`(.*)`$/

function compact(value: string) {
  return value.replace(whitespace, " ").trim()
}

function implementation(
  checker: ts.TypeChecker,
  node: ts.Node | undefined
): ts.FunctionLikeDeclaration | undefined {
  if (!node) return
  if (
    ts.isArrowFunction(node) ||
    ts.isFunctionExpression(node) ||
    ts.isFunctionDeclaration(node)
  ) {
    return node
  }
  if (ts.isVariableDeclaration(node)) {
    return implementation(checker, node.initializer)
  }
  if (ts.isCallExpression(node)) {
    return implementation(checker, node.arguments.at(0))
  }
  if (ts.isIdentifier(node)) {
    return implementation(
      checker,
      checker.getSymbolAtLocation(node)?.valueDeclaration
    )
  }
}

function propBindings(fn: ts.FunctionLikeDeclaration | undefined) {
  const first = fn?.parameters.at(0)?.name
  if (!first) return []
  if (ts.isObjectBindingPattern(first)) return first.elements
  if (!fn?.body || !ts.isBlock(fn.body)) return []
  for (const statement of fn.body.statements) {
    if (!ts.isVariableStatement(statement)) continue
    for (const { name, initializer } of statement.declarationList
      .declarations) {
      if (
        ts.isObjectBindingPattern(name) &&
        initializer?.getText() === first.getText()
      ) {
        return name.elements
      }
    }
  }
  return []
}

function defaultText(checker: ts.TypeChecker, expression: ts.Expression) {
  if (ts.isIdentifier(expression)) {
    const declaration =
      checker.getSymbolAtLocation(expression)?.valueDeclaration
    if (
      declaration &&
      ts.isVariableDeclaration(declaration) &&
      declaration.initializer &&
      declaration.getSourceFile() === expression.getSourceFile()
    ) {
      const value = compact(declaration.initializer.getText())
      if (value.length <= 120) return value
    }
  }
  return compact(expression.getText())
}

function tagText(symbol: ts.Symbol, name: string, checker: ts.TypeChecker) {
  const tag = symbol.getJsDocTags(checker).find((entry) => entry.name === name)
  return compact(ts.displayPartsToString(tag?.text)).replace(backticks, "$1")
}

const inheritedDescriptions = new Map([
  ["className", "Additional CSS classes for the component."],
  ["children", "Content rendered inside the component."],
  ["style", "Inline styles for the component."],
  ["ref", "Ref forwarded to the component."],
  ["onClick", "Called when the element is clicked."],
  ["width", "Width of the pattern tile."],
  ["height", "Height of the pattern tile."],
  ["value", "Identifier of the item."],
  ["id", "ID of the tweet to display."],
  ["dir", "Reading direction."],
  ["variant", "Visual variant of the button."],
  ["size", "Size of the button."],
  ["apiUrl", "Endpoint used to fetch the tweet."],
  ["fetchOptions", "Request options for loading the tweet."],
  ["fallback", "Content to show while the tweet loads."],
  ["components", "Custom components for rendering the tweet."],
  ["onError", "Called if the tweet cannot be loaded."],
  ["onPointerMove", "Called when the pointer moves across the card."],
  ["onPointerEnter", "Called when the pointer enters the card."],
  ["onPointerLeave", "Called when the pointer leaves the card."],
  ["onAnimationComplete", "Called when the animation finishes."],
])

function describe(
  symbol: ts.Symbol,
  checker: ts.TypeChecker,
  inherited: boolean
) {
  const fallback = inheritedDescriptions.get(symbol.name)
  if (inherited && fallback) return fallback
  return (
    compact(ts.displayPartsToString(symbol.getDocumentationComment(checker))) ||
    tagText(symbol, "description", checker) ||
    fallback ||
    ""
  )
}

function propType(
  checker: ts.TypeChecker,
  symbol: ts.Symbol,
  file: ts.SourceFile
) {
  const type = checker.getTypeOfSymbolAtLocation(symbol, file)
  const flags =
    ts.TypeFormatFlags.NoTruncation |
    ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope
  if (type.isUnion() && symbol.flags & ts.SymbolFlags.Optional) {
    const values = type.types.filter(
      (member) => member !== checker.getUndefinedType()
    )
    if (
      values.length &&
      values.every(
        (member) => member.isStringLiteral() || member.isNumberLiteral()
      )
    ) {
      return values
        .map((member) => checker.typeToString(member, file, flags))
        .join(" | ")
    }
  }
  const value = compact(checker.typeToString(type, file, flags))
  return symbol.flags & ts.SymbolFlags.Optional
    ? value.replace(optionalSuffix, "")
    : value
}

function resolveExport(
  checker: ts.TypeChecker,
  file: ts.SourceFile,
  exportName: string
) {
  const moduleSymbol = checker.getSymbolAtLocation(file)
  const entry =
    moduleSymbol &&
    checker
      .getExportsOfModule(moduleSymbol)
      .find((item) => item.name === exportName)
  if (!entry) {
    throw new Error(`Unknown export ${exportName} in ${file.fileName}`)
  }
  return entry.flags & ts.SymbolFlags.Alias
    ? checker.getAliasedSymbol(entry)
    : entry
}

function bindingsFor(checker: ts.TypeChecker, symbol: ts.Symbol) {
  const bindings = new Map<string, ts.Expression | undefined>()
  const fn = implementation(checker, symbol.valueDeclaration)
  for (const binding of propBindings(fn)) {
    if (!binding.dotDotDotToken) {
      bindings.set(
        (binding.propertyName ?? binding.name).getText(),
        binding.initializer
      )
    }
  }
  return bindings
}

export function extractProps(
  program: ts.Program,
  file: ts.SourceFile,
  exportName: string,
  field?: string
): PropInfo[] {
  const checker = program.getTypeChecker()
  const symbol = resolveExport(checker, file, exportName)
  const signature = checker
    .getTypeOfSymbolAtLocation(symbol, file)
    .getCallSignatures()
    .at(0)
  const parameter = signature?.getParameters().at(0)
  let props = parameter
    ? checker.getTypeOfSymbolAtLocation(parameter, file)
    : checker.getDeclaredTypeOfSymbol(symbol)
  if (field) {
    const property = props.getProperty(field)
    if (!property) throw new Error(`Unknown field ${exportName}.${field}`)
    props = checker.getNonNullableType(
      checker.getTypeOfSymbolAtLocation(property, file)
    )
  }

  const bindings =
    parameter && !field ? bindingsFor(checker, symbol) : undefined
  const rows: PropInfo[] = []
  for (const prop of props.getProperties()) {
    const local = prop.declarations?.some(
      (declaration) => declaration.getSourceFile() === file
    )
    const inherited = !field && !local
    const common = prop.name === "ref" || prop.name === "className"
    if (inherited && !common && !bindings?.has(prop.name)) continue
    const initial = bindings?.get(prop.name)
    const value = initial
      ? defaultText(checker, initial)
      : tagText(prop, "default", checker) ||
        tagText(prop, "defaultValue", checker)
    const required = !(prop.flags & ts.SymbolFlags.Optional)
    rows.push({
      name: prop.name,
      type: propType(checker, prop, file),
      required,
      description: describe(prop, checker, inherited),
      ...(!required && value ? { default: value } : {}),
    })
  }
  if (!rows.length) {
    throw new Error(`No public props for ${file.fileName}.${exportName}`)
  }
  return rows
}
