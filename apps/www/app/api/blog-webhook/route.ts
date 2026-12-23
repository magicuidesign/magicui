import { timingSafeEqual } from "node:crypto"
import { NextResponse, type NextRequest } from "next/server"

const REPO_OWNER = "magicuidesign"
const REPO_NAME = "magicui"
const BRANCH = "main"
const WORKFLOW_FILE = "publish-article.yml"

function isSameSecret(received: string, expected: string) {
  const receivedBytes = Buffer.from(received)
  const expectedBytes = Buffer.from(expected)
  return (
    receivedBytes.length === expectedBytes.length &&
    timingSafeEqual(receivedBytes, expectedBytes)
  )
}

export async function POST(request: NextRequest) {
  // Fail closed: without a configured token the expected header would be the
  // literal string "Bearer undefined", which any caller could send.
  const token = process.env.BLOG_WEBHOOK_ACCESS_TOKEN
  if (!token) {
    return NextResponse.json(
      { error: "Webhook not configured" },
      { status: 500 }
    )
  }

  const auth = request.headers.get("authorization")
  if (!auth || !isSameSecret(auth, `Bearer ${token}`)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  // Get the raw payload from the incoming webhook
  const body = await request.json()
  const payload = JSON.stringify(body)

  // Call GitHub Actions workflow_dispatch
  const ghResp = await fetch(
    `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/actions/workflows/${WORKFLOW_FILE}/dispatches`,
    {
      method: "POST",
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ref: BRANCH,
        inputs: { payload },
      }),
    }
  )

  const text = await ghResp.text()

  if (!ghResp.ok) {
    return NextResponse.json(
      { error: "GitHub error", details: text },
      { status: 500 }
    )
  }

  return NextResponse.json({ message: "Workflow dispatched", details: text })
}
