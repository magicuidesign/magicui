import { ui } from "@/registry/registry-ui"

export const installHeading = "Install the dependencies."

export function getInstallCommands(slug: string) {
  const item = ui.find(({ name }) => name === slug)
  const packages = item?.dependencies?.join(" ")
  const components = item?.registryDependencies?.join(" ")
  const commands: {
    __npm__: string
    __pnpm__: string
    __yarn__: string
    __bun__: string
  }[] = []

  if (packages) {
    commands.push({
      __npm__: `npm install ${packages}`,
      __pnpm__: `pnpm add ${packages}`,
      __yarn__: `yarn add ${packages}`,
      __bun__: `bun add ${packages}`,
    })
  }
  if (components) {
    commands.push({
      __npm__: `npx shadcn@latest add ${components}`,
      __pnpm__: `pnpm dlx shadcn@latest add ${components}`,
      __yarn__: `yarn dlx shadcn@latest add ${components}`,
      __bun__: `bunx --bun shadcn@latest add ${components}`,
    })
  }
  return commands
}
