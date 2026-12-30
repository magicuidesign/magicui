import { Suspense, use, useState } from "react"
import { createRoot } from "react-dom/client"

import { IconCloud } from "@/registry/magicui/icon-cloud"

const { promise, resolve } = Promise.withResolvers<void>()

function Sibling() {
  const [loading, setLoading] = useState(false)
  if (loading) use(promise)
  return (
    <button type="button" onClick={() => setLoading(true)}>
      Suspend
    </button>
  )
}

const fallback = (
  <button type="button" onClick={() => resolve()}>
    Reveal
  </button>
)

createRoot(document.body).render(
  <Suspense fallback={fallback}>
    <IconCloud />
    <Sibling />
  </Suspense>
)
