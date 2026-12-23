import ts from "typescript-api"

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

const commonDescriptions = new Map([
  ["className", "Additional CSS classes for the component."],
  ["children", "Content rendered inside the component."],
  ["style", "Inline styles for the component."],
  ["ref", "Ref forwarded to the component."],
  ["onClick", "Called when the element is clicked."],
])

const parameterDefault = /^\s*=\s*(.+?)\](?:\s|$)/
const parameterDash = /^-\s+/
const inlineLink = /\{@link(?:code|plain)?\s+([^\s|}]+)(?:[\s|]+([^}]*))?\}/g

function formatLinks(text: string) {
  return text.replace(inlineLink, (_, target: string, label?: string) => {
    if (target.startsWith("https://")) return `[${label || target}](${target})`
    return label || `\`${target.split(".").at(-1)}\``
  })
}

function parameterDocs(symbol: ts.Symbol, field?: string) {
  const docs = new Map<string, { description: string; default?: string }>()
  const prefix = field ? `props.${field}.` : "props."
  const declaration = symbol.valueDeclaration
  if (!declaration) return docs
  for (const tag of ts.getJSDocTags(declaration)) {
    if (!ts.isJSDocParameterTag(tag)) continue
    const path = tag.name.getText()
    if (!path.startsWith(prefix)) continue
    const name = path.slice(prefix.length)
    if (name.includes(".")) continue
    if (docs.has(name)) {
      throw new Error(`Duplicate @param for ${symbol.name}.${name}`)
    }
    const comment = ts.getTextOfJSDocComment(tag.comment) ?? ""
    const suffix = tag.getSourceFile().text.slice(tag.name.end, tag.end)
    docs.set(name, {
      description: compact(comment).replace(parameterDash, ""),
      default: tag.isBracketed ? parameterDefault.exec(suffix)?.[1] : undefined,
    })
  }
  return docs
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

function publicProperties(props: ts.Type) {
  const properties = new Map<string, ts.Symbol[]>()
  for (const prop of props.getProperties()) properties.set(prop.name, [prop])
  if (props.isUnion()) {
    for (const variant of props.types) {
      for (const prop of variant.getProperties()) {
        if (props.getProperty(prop.name)) continue
        const group = properties.get(prop.name) ?? []
        group.push(prop)
        properties.set(prop.name, group)
      }
    }
  }
  return properties
}

function variantNote(
  checker: ts.TypeChecker,
  props: ts.Type,
  name: string,
  file: ts.SourceFile
) {
  if (!props.isUnion() || props.getProperty(name)) return ""
  for (const key of props.getProperties()) {
    const values = props.types.map((variant) => {
      const tag = variant.getProperty(key.name)
      if (!tag) return
      const type = checker.getTypeOfSymbolAtLocation(tag, file)
      if (type.isLiteral() || type.flags & ts.TypeFlags.BooleanLiteral) {
        return checker.typeToString(type, file)
      }
    })
    if (values.includes(undefined) || new Set(values).size !== values.length) {
      continue
    }
    return props.types
      .flatMap((variant, index) => {
        const member = variant.getProperty(name)
        if (!member) return []
        const label =
          member.flags & ts.SymbolFlags.Optional ? "Optional" : "Required"
        return [`${label} when \`${key.name}\` is \`${values[index]}\`.`]
      })
      .join(" ")
  }
  return ""
}

export function extractProps(
  program: ts.Program,
  file: ts.SourceFile,
  entry: ts.Symbol,
  field?: string
): PropInfo[] {
  const checker = program.getTypeChecker()
  const symbol =
    entry.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(entry) : entry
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
    if (!property) throw new Error(`Unknown field ${entry.name}.${field}`)
    props = checker.getNonNullableType(
      checker.getTypeOfSymbolAtLocation(property, file)
    )
  }

  const bindings =
    parameter && !field ? bindingsFor(checker, symbol) : undefined
  const docs = parameterDocs(symbol, field)
  const rows: PropInfo[] = []
  for (const [name, members] of publicProperties(props)) {
    const [prop] = members
    const local = members.some((member) =>
      member.declarations?.some(
        (declaration) =>
          !program.isSourceFileFromExternalLibrary(declaration.getSourceFile())
      )
    )
    const inherited = !field && !local
    if (
      inherited &&
      name !== "ref" &&
      name !== "className" &&
      !bindings?.has(name) &&
      !docs.has(name)
    ) {
      continue
    }
    const initial = bindings?.get(name)
    const param = docs.get(name)
    const value = initial
      ? defaultText(checker, initial)
      : (param?.default ??
        (tagText(prop, "default", checker) ||
          tagText(prop, "defaultValue", checker)))
    const required =
      props.getProperty(name) !== undefined &&
      !(prop.flags & ts.SymbolFlags.Optional)
    const description =
      param?.description ||
      (inherited && commonDescriptions.get(name)) ||
      compact(ts.displayPartsToString(prop.getDocumentationComment(checker))) ||
      tagText(prop, "description", checker) ||
      ""
    const note = variantNote(checker, props, name, file)
    rows.push({
      name,
      type: [
        ...new Set(members.map((member) => propType(checker, member, file))),
      ].join(" | "),
      required,
      description: formatLinks(
        description && note ? `${description} ${note}` : description
      ),
      ...(!required && value ? { default: value } : {}),
    })
  }
  if (!rows.length) {
    throw new Error(`No public props for ${file.fileName}.${entry.name}`)
  }
  return rows
}
