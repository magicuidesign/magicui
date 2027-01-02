import { useEffect, useState } from "react"
import { createRoot } from "react-dom/client"

import { MorphingText } from "@/registry/magicui/morphing-text"

function Parent() {
  const [tick, setTick] = useState(0)

  useEffect(() => {
    const update = () => {
      setTick((value) => value + 1)
      frame = requestAnimationFrame(update)
    }
    let frame = requestAnimationFrame(update)
    return () => cancelAnimationFrame(frame)
  }, [])

  return (
    <>
      <output>{tick}</output>
      <MorphingText texts={["Hello", "Morphing", "Text"]} />
    </>
  )
}

createRoot(document.body).render(<Parent />)
