export const dynamic = "force-dynamic"

export async function GET(request: Request) {
  if (process.env.NODE_ENV !== "development")
    return new Response(null, { status: 404 })
  const handler = await import("vibegarden/next")
  return handler.GET(request)
}

export const HEAD = GET
export const POST = GET
