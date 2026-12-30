import { Activity, Suspense, use, useState } from "react"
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

function Fixture() {
  const [hidden, setHidden] = useState(false)
  return (
    <>
      <button type="button" onClick={() => setHidden(!hidden)}>
        {hidden ? "Show" : "Hide"}
      </button>
      <Activity mode={hidden ? "hidden" : "visible"}>
        <Suspense fallback={fallback}>
          <IconCloud />
          <Sibling />
        </Suspense>
      </Activity>
    </>
  )
}

createRoot(document.body).render(<Fixture />)
