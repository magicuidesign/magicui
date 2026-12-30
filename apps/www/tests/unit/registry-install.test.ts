import assert from "node:assert/strict"
import { spawn } from "node:child_process"
import { once } from "node:events"
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs"
import { createServer } from "node:http"
import { tmpdir } from "node:os"
import path from "node:path"
import { it } from "node:test"
import { fileURLToPath } from "node:url"
import { parse } from "postcss"

const www = path.join(import.meta.dirname, "../..")
const components = ["animated-beam", "marquee", "particles"]
const demos = ["animated-beam-demo", "marquee-demo"]

function createRegistry() {
  const items = new Map(
    [...components, ...demos].map((name) => [
      `/${name}.json`,
      readFileSync(path.join(www, "public/r", `${name}.json`)),
    ])
  )
  return createServer((request, response) => {
    const item = items.get(request.url ?? "")
    response.writeHead(item ? 200 : 404, { "Content-Type": "application/json" })
    response.end(item)
  })
}

function createProject(cwd: string, registry: string) {
  function writeJson(file: string, data: object) {
    writeFileSync(path.join(cwd, file), JSON.stringify(data))
  }

  writeJson("package.json", {
    dependencies: { tailwindcss: "^4", motion: "^12" },
  })
  writeJson("components.json", {
    style: "new-york",
    rsc: true,
    tsx: true,
    tailwind: {
      config: "",
      css: "globals.css",
      baseColor: "",
      cssVariables: true,
    },
    aliases: {
      components: "@/components",
      ui: "@/components/widgets",
      utils: "@/cn",
    },
    registries: { "@magicui": `${registry}/{name}.json` },
  })
  writeJson("tsconfig.json", {
    compilerOptions: {
      strict: true,
      noEmit: true,
      skipLibCheck: true,
      module: "esnext",
      moduleResolution: "bundler",
      jsx: "react-jsx",
      types: ["react"],
      paths: { "@/*": ["./*"] },
    },
    files: [
      ...demos.map((name) => `components/${name}.tsx`),
      ...components.map((name) => `components/widgets/${name}.tsx`),
    ],
  })
  writeFileSync(path.join(cwd, "globals.css"), '@import "tailwindcss";\n')
  writeFileSync(
    path.join(cwd, "cn.d.ts"),
    "export function cn(...inputs: unknown[]): string"
  )

  // Only expose the packages the demo consumer has, without downloading them.
  mkdirSync(path.join(cwd, "node_modules/@types"), { recursive: true })
  for (const pkg of ["react", "@types/react", "motion"]) {
    symlinkSync(
      path.join(www, "node_modules", pkg),
      path.join(cwd, "node_modules", pkg),
      "junction"
    )
  }
}

it("installs the Animated Beam and Marquee demos and Particles without Node types", async (t) => {
  const cwd = mkdtempSync(path.join(tmpdir(), "magicui-"))
  t.after(() => rmSync(cwd, { recursive: true, force: true }))
  const server = createRegistry()
  server.listen(0, "127.0.0.1")
  await once(server, "listening")
  t.after(() => {
    server.close()
  })
  const address = server.address()
  assert.ok(address && typeof address !== "string")
  const registry = `http://127.0.0.1:${address.port}`
  createProject(cwd, registry)

  async function run(script: string, ...args: string[]) {
    const child = spawn(process.execPath, [script, ...args], {
      cwd,
      env: {
        ...process.env,
        REGISTRY_URL: registry,
        npm_config_offline: "true",
      },
      stdio: "inherit",
      timeout: 30000,
    })
    const [code] = await once(child, "close")
    assert.equal(code, 0, `${script} ${args.join(" ")} failed`)
  }

  await run(
    fileURLToPath(import.meta.resolve("shadcn")),
    "add",
    "--yes",
    "--silent",
    ...demos.map((name) => `@magicui/${name}`),
    "@magicui/particles"
  )
  await run(path.join(www, "node_modules/typescript/bin/tsc"))

  const css = readFileSync(path.join(cwd, "globals.css"), "utf8")
  const transforms = new Map<string, string>()
  parse(css).walkAtRules("keyframes", (frames) => {
    frames.walkRules((rule) => {
      rule.walkDecls("transform", (decl) => {
        transforms.set(`${frames.params} ${rule.selector}`, decl.value)
      })
    })
  })

  for (const [name, axis] of Object.entries({
    marquee: "X",
    "marquee-vertical": "Y",
  })) {
    assert.match(css, new RegExp(`--animate-${name}:\\s*${name}\\s`))
    assert.equal(
      transforms.get(`${name} from`),
      `translate${axis}(0)`,
      `${name} from`
    )
    assert.equal(
      transforms.get(`${name} to`),
      `translate${axis}(calc(-100% - var(--gap)))`,
      `${name} to`
    )
  }
})
