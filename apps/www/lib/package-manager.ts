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
  const rule = rules.find(
    ({ npm }) =>
      command === npm ||
      (command.startsWith(npm) && /\s/.test(command.charAt(npm.length)))
  )
  if (!rule) return
  const rest = command.slice(rule.npm.length)
  if (rule.npm === "npm install" && !rest.trim()) {
    return {
      __npm__: command,
      __yarn__: "yarn install" + rest,
      __pnpm__: "pnpm install" + rest,
      __bun__: "bun install" + rest,
    }
  }

  return {
    __npm__: command,
    __yarn__: rule.yarn + rest,
    __pnpm__: rule.pnpm + rest,
    __bun__: rule.bun + rest,
  }
}
