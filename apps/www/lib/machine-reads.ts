const captureUrl = "https://us.i.posthog.com/i/v0/e/"
const captureTimeoutMs = 3000
const maxUserAgentLength = 200

const registryItemPath = /^\/r\/([a-z0-9-]+)\.json$/
const docsMarkdownPath = /^\/(docs(?:\/[a-z0-9-]+)*)\.md$/

const staticReads: Record<string, MachineRead> = {
  "/registry.json": { event: "registry_item_fetched", name: "registry" },
  "/llms.txt": { event: "llm_doc_fetched", doc: "llms.txt" },
  "/llms-full.txt": { event: "llm_doc_fetched", doc: "llms-full.txt" },
}

// The first match wins, so a product token must come before the engine it
// builds on: most browsers and many bots also send "Mozilla".
const clients: [client: string, pattern: RegExp][] = [
  ["shadcn", /shadcn/i],
  ["chatgpt", /ChatGPT-User|GPTBot|OAI-SearchBot/i],
  ["claude", /Claude-User|ClaudeBot|Claude-SearchBot|claude-code/i],
  ["perplexity", /Perplexity/i],
  ["google", /Googlebot|Google-Extended|GoogleOther/i],
  ["bing", /bingbot/i],
  ["crawler", /bot\b|crawler|spider|externalagent|externalhit/i],
  ["node-fetch", /node-fetch/i],
  ["node", /^node$|undici/i],
  ["bun", /^Bun\//],
  ["deno", /^Deno\//],
  ["curl", /^curl\//i],
  ["python", /python|aiohttp|httpx/i],
  ["browser", /^Mozilla\//],
]

export type MachineRead =
  | { event: "registry_item_fetched"; name: string }
  | { event: "llm_doc_fetched"; doc: string }

export type MachineReadRequest = {
  pathname: string
  host: string
  userAgent: string | null
  ip: string | null
  country: string | null
}

/**
 * Names the read when a request is for a file that tools fetch without a
 * browser: a registry item (the shadcn CLI, v0 and the MCP server) or a
 * Markdown copy of the docs (AI agents).
 */
export function matchMachineRead(
  method: string,
  pathname: string
): MachineRead | null {
  if (method !== "GET") return null

  const staticRead = staticReads[pathname]
  if (staticRead) return staticRead

  const name = registryItemPath.exec(pathname)?.[1]
  if (name) return { event: "registry_item_fetched", name }

  const doc = docsMarkdownPath.exec(pathname)?.[1]
  if (doc) return { event: "llm_doc_fetched", doc }

  return null
}

export function classifyClient(userAgent: string | null): string {
  if (!userAgent) return "unknown"
  return clients.find(([, pattern]) => pattern.test(userAgent))?.[0] ?? "other"
}

/**
 * Makes an id that stays the same for one caller during one UTC day, so that
 * repeat fetches count once. The IP address goes into the hash and is not sent.
 */
export async function dailyVisitorId(
  ip: string | null,
  userAgent: string | null,
  day: string
): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(`${day}|${ip ?? ""}|${userAgent ?? ""}`)
  )
  const hex = Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0")
  ).join("")
  return `read_${hex.slice(0, 32)}`
}

export async function buildCapture(
  read: MachineRead,
  request: MachineReadRequest,
  apiKey: string,
  now: Date
) {
  const timestamp = now.toISOString()
  const { event, ...detail } = read

  return {
    api_key: apiKey,
    event,
    distinct_id: await dailyVisitorId(
      request.ip,
      request.userAgent,
      timestamp.slice(0, 10)
    ),
    timestamp,
    properties: {
      ...detail,
      client: classifyClient(request.userAgent),
      user_agent: request.userAgent?.slice(0, maxUserAgentLength) ?? null,
      country: request.country,
      $host: request.host,
      $pathname: request.pathname,
      $process_person_profile: false,
      $geoip_disable: true,
    },
  }
}

/**
 * Sends one event for a machine read. It never throws, because a failure to
 * count a fetch must not affect the fetch.
 */
export async function captureMachineRead(
  read: MachineRead,
  request: MachineReadRequest,
  apiKey: string
): Promise<void> {
  try {
    await fetch(captureUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(
        await buildCapture(read, request, apiKey, new Date())
      ),
      signal: AbortSignal.timeout(captureTimeoutMs),
    })
  } catch {
    // The count is best effort.
  }
}
