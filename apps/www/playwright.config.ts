import { defineConfig } from "@playwright/test"

const port = Number(process.env.PLAYWRIGHT_PORT ?? 3217)
const baseURL = `http://localhost:${port}`

// Each frame of these takes the software renderer up to a second.
const heavy = /globe-|flickering-grid/

export default defineConfig({
  testDir: "./tests/browser",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  // A retry would hide a flaky component, so a failure is always reported.
  retries: 0,
  // Software WebGL uses the CPU. On a 4 core runner, 4 workers are slower than 2.
  workers: process.env.CI ? 2 : 8,
  timeout: 90_000,
  reporter: process.env.CI ? [["github"], ["dot"]] : [["dot"]],
  use: {
    baseURL,
    trace: "off",
    launchOptions: {
      // Render WebGL on the CPU so that CI and a computer with a GPU agree.
      args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
    },
  },
  projects: [
    { name: "examples", grepInvert: heavy },
    // One at a time, or two of them slow each other until they time out.
    { name: "heavy examples", grep: heavy, workers: 1 },
  ],
  webServer: {
    command: `pnpm exec next start --port ${port}`,
    url: `${baseURL}/robots.txt`,
    reuseExistingServer: false,
  },
})
