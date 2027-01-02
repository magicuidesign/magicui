import path from "node:path"

export function formatRegistryFile(installPath: string, content: string) {
  const language = path.extname(installPath).slice(1)
  let fenceLength = 4
  for (const [, ticks] of content.matchAll(/^ {0,3}(`{4,})[ \t]*$/gm)) {
    fenceLength = Math.max(fenceLength, ticks.length + 1)
  }
  const fence = "`".repeat(fenceLength)
  return [
    `--- file: ${installPath} ---`,
    fence + language,
    content.endsWith("\n") ? content.slice(0, -1) : content,
    fence,
    "",
  ].join("\n")
}
