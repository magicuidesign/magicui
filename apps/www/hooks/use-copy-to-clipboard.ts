"use client"

import * as React from "react"
import { toast } from "sonner"

export function useCopyToClipboard({
  timeout = 2000,
  onCopy,
}: {
  timeout?: number
  onCopy?: () => void
} = {}) {
  const [isCopied, setIsCopied] = React.useState(false)
  const mounted = React.useRef(false)

  React.useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  React.useEffect(() => {
    if (!isCopied || timeout === 0) return
    const timer = setTimeout(() => setIsCopied(false), timeout)
    return () => clearTimeout(timer)
  }, [isCopied, timeout])

  const copyToClipboard = async (value: string) => {
    if (!value) return false

    try {
      await navigator.clipboard.writeText(value)
    } catch {
      if (mounted.current) setIsCopied(false)
      toast.error("Could not copy to the clipboard.")
      return false
    }

    if (mounted.current) setIsCopied(true)
    onCopy?.()
    return true
  }

  return { isCopied, copyToClipboard }
}
