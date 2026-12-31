import {
  NextResponse,
  type NextFetchEvent,
  type NextRequest,
} from "next/server"

import { captureMachineRead, matchMachineRead } from "@/lib/machine-reads"

const posthogApiKey = process.env.NEXT_PUBLIC_POSTHOG_API_KEY?.trim() ?? ""

export function proxy(request: NextRequest, event: NextFetchEvent) {
  const { pathname, host } = request.nextUrl
  const read = posthogApiKey && matchMachineRead(request.method, pathname)

  if (read) {
    event.waitUntil(
      captureMachineRead(
        read,
        {
          pathname,
          host,
          userAgent: request.headers.get("user-agent"),
          ip:
            request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
            null,
          country: request.headers.get("x-vercel-ip-country"),
        },
        posthogApiKey
      )
    )
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    "/r/:path*",
    "/registry.json",
    "/llms.txt",
    "/llms-full.txt",
    "/docs/:path*.md",
  ],
}
