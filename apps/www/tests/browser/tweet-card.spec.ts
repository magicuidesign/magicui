import { expect, openPreview, test } from "./preview"

test("Community Notes only link text with a URL", async ({ page }) => {
  const text = "📌 Read context and source."
  await page.route("**/api/tweet/*", (route) =>
    route.fulfill({
      json: {
        data: {
          id_str: "1",
          user: { name: "Author", screen_name: "author" },
          text: "Post",
          display_text_range: [0, 4],
          birdwatch_pivot: {
            shorttitle: "Community Note",
            destinationUrl: "https://example.com/note",
            subtitle: {
              text,
              entities: [
                { fromIndex: 2, toIndex: 6 },
                { fromIndex: 7, toIndex: 14, ref: { url: { url: " " } } },
                {
                  fromIndex: 19,
                  toIndex: 25,
                  ref: { url: { url: "https://example.com/source" } },
                },
              ],
            },
          },
        },
      },
    })
  )
  await openPreview(page, "tweet-card-demo")
  const note = page.getByText(text, { exact: true })
  await expect(note).toBeVisible()
  await expect(note.locator("a")).toHaveCount(1)
  await expect(note.getByRole("link", { name: "source" })).toHaveAttribute(
    "href",
    "https://example.com/source"
  )
})
