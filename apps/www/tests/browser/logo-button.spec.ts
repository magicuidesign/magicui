import { expect, test } from "./preview"

test("a denied logo copy reports the failure and can be retried", async ({
  page,
  context,
}) => {
  await context.grantPermissions([])
  await page.goto("/docs")
  const logo = page.getByRole("banner").getByRole("link", { name: "Home" })
  const failed = page.getByText("Could not copy to the clipboard.")
  const copied = page.getByText("Logo copied to clipboard")
  for (const format of ["SVG", "PNG"]) {
    await logo.click({ button: "right" })
    await page.getByRole("menuitem", { name: `Copy Logo as ${format}` }).click()
    await expect(failed).toHaveCount(format === "SVG" ? 1 : 2)
  }
  await expect(copied).toHaveCount(0)

  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  await logo.click({ button: "right" })
  await page.getByRole("menuitem", { name: "Copy Logo as SVG" }).click()
  await expect(copied).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
    "<svg"
  )
})
