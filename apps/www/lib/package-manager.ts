const rules = [
  { npm: "npm install", yarn: "yarn add", pnpm: "pnpm add", bun: "bun add" },
  {
    npm: "npm create",
    yarn: "yarn create",
    pnpm: "pnpm create",
    bun: "bun create",
  },
  { npm: "npm run", yarn: "yarn", pnpm: "pnpm", bun: "bun" },
  { npm: "npx", yarn: "yarn dlx", pnpm: "pnpm dlx", bun: "bunx --bun" },
]

export function packageManagerCommands(command: string) {
  const rule = rules.find(({ npm }) => command.startsWith(npm))
  if (!rule) return
  const rest = command.slice(rule.npm.length)
  return {
    __npm__: command,
    __yarn__: rule.yarn + rest,
    __pnpm__: rule.pnpm + rest,
    __bun__: rule.bun + rest,
  }
}
