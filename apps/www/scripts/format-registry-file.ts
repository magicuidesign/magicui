import path from "node:path"

export function formatRegistryFile(installPath: string, content: string) {
  const language = path.extname(installPath).slice(1)
  const fence = "````"
  return [
    `--- file: ${installPath} ---`,
    fence + language,
    content.endsWith("\n") ? content.slice(0, -1) : content,
    fence,
    "",
  ].join("\n")
}
