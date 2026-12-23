import { expect, test } from "./preview"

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
