import assert from "node:assert/strict"
import { it } from "node:test"

import { getGitHubIssueUrl } from "@/lib/github"

const issueUrl = (labels: string[]) =>
  new URL(
    getGitHubIssueUrl({
      owner: "magicuidesign",
      repo: "magicui",
      labels,
      template: "bug_report.yml",
    })
  )

it("encodes multiple issue labels in a single comma-separated parameter", () => {
  const params = issueUrl(["bug", "help wanted"]).searchParams
  assert.deepEqual(params.getAll("labels"), ["bug,help wanted"])
  assert.equal(params.get("template"), "bug_report.yml")
})

it("preserves a single issue label", () => {
  assert.deepEqual(issueUrl(["bug"]).searchParams.getAll("labels"), ["bug"])
})

it("omits the labels parameter when no labels are supplied", () => {
  assert.equal(issueUrl([]).searchParams.has("labels"), false)
})
