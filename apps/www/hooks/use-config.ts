import { useAtom } from "jotai"
import { atomWithStorage } from "jotai/utils"

type Config = {
  packageManager: "npm" | "yarn" | "pnpm" | "bun"
  installationType: "cli" | "manual"
}

const defaultConfig: Config = {
  packageManager: "pnpm",
  installationType: "cli",
}

const configAtom = atomWithStorage<Config | null>("config", defaultConfig)

export function useConfig() {
  const [config, setConfig] = useAtom(configAtom)
  return [config ?? defaultConfig, setConfig] as const
}
