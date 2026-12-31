import { expect, test } from "./preview"

test("a denied code copy reports the failure and can be retried", async ({
  page,
  context,
}) => {
  await context.grantPermissions([])
  await page.goto("/docs/components/animated-beam")
  await page.getByRole("tab", { name: "Code", exact: true }).first().click()
  const source = page.locator('[data-slot="code"]').first()
  const copy = source.getByRole("button", { name: "Copy", exact: true })
  await copy.click()
  await expect(page.getByText("Could not copy to the clipboard.")).toBeVisible()
  await expect(copy).toBeVisible()

  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  await copy.click()
  await expect(source.getByRole("button", { name: "Copied" })).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
    "AnimatedBeam"
  )
})

test("install commands default to pnpm and remember a new choice after a stored null", async ({
  page,
}) => {
  await page.addInitScript(() => {
    if (localStorage.getItem("config") === null) {
      localStorage.setItem("config", "null")
    }
  })

  const url = "/docs/components/file-tree"
  const command = "shadcn@latest add @magicui/file-tree"
  await page.goto(url)
  await expect(
    page.getByText(`pnpm dlx ${command}`, { exact: true })
  ).toBeVisible()

  await page.getByRole("tab", { name: "yarn" }).click()
  await page.goto(url)
  await expect(
    page.getByText(`yarn dlx ${command}`, { exact: true })
  ).toBeVisible()
})

test("Manual shows and copies both dependency commands for the selected package manager", async ({
  page,
}) => {
  await page.addInitScript(() => {
    let copied = ""
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText(text: string) {
          copied = text
          return Promise.resolve()
        },
        readText: () => Promise.resolve(copied),
      },
    })
  })

  const url = "/docs/components/file-tree"
  await page.goto(url)
  await page.getByRole("tab", { name: "Manual" }).click()
  const manual = page.getByRole("tabpanel", { name: "Manual" })
  const packages = "@radix-ui/react-accordion lucide-react"
  const components = "shadcn@latest add button scroll-area"
  await expect(
    manual.getByText(`pnpm add ${packages}`, { exact: true })
  ).toBeVisible()
  await expect(
    manual.getByText(`pnpm dlx ${components}`, { exact: true })
  ).toBeVisible()

  await manual.getByRole("tab", { name: "yarn" }).first().click()
  await expect(
    manual.getByText(`yarn add ${packages}`, { exact: true })
  ).toBeVisible()
  await expect(
    manual.getByText(`yarn dlx ${components}`, { exact: true })
  ).toBeVisible()
  await manual
    .getByRole("button", { name: "Copy", exact: true })
    .first()
    .click()
  const clipboard = () => page.evaluate(() => navigator.clipboard.readText())
  expect(await clipboard()).toBe(`yarn add ${packages}`)

  await page.getByRole("button", { name: "Copy Page" }).click()
  const markdown = await clipboard()
  expect(markdown).toContain(`npm install ${packages}`)
  expect(markdown).toContain(`npx ${components}`)
  const response = await page.request.get(`${url}.md`)
  expect(await response.text()).toBe(markdown)
})
