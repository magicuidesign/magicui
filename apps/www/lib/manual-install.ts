import { packageManagerCommands } from "@/lib/package-manager"
import { ui } from "@/registry/registry-ui"

export const installHeading = "Install the dependencies."

export function getInstallCommands(slug: string) {
  const item = ui.find(({ name }) => name === slug)
  const packages = item?.dependencies?.join(" ")
  const components = item?.registryDependencies?.join(" ")
  return [
    packages && `npm install ${packages}`,
    components && `npx shadcn@latest add ${components}`,
  ].flatMap((command) => (command && packageManagerCommands(command)) || [])
}
