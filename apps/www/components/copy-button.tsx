"use client"

import type * as React from "react"
import { CheckIcon, ClipboardIcon } from "lucide-react"

import { trackEvent, type Event } from "@/lib/events"
import { cn } from "@/lib/utils"
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

export function CopyButton({
  value,
  className,
  variant = "ghost",
  event,
  ...props
}: React.ComponentProps<typeof Button> & {
  value: string
  src?: string
  event?: Event
}) {
  const { copyToClipboard, isCopied } = useCopyToClipboard({
    onCopy: () => {
      if (event) trackEvent(event)
    },
  })

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          data-slot="copy-button"
          size="icon"
          variant={variant}
          className={cn(
            "bg-code absolute top-3 right-2 z-10 size-7 hover:opacity-100 focus-visible:opacity-100",
            className
          )}
          onClick={() => void copyToClipboard(value)}
          {...props}
        >
          <span className="sr-only">{isCopied ? "Copied" : "Copy"}</span>
          {isCopied ? <CheckIcon /> : <ClipboardIcon />}
        </Button>
      </TooltipTrigger>
      <TooltipContent>
        {isCopied ? "Copied" : "Copy to Clipboard"}
      </TooltipContent>
    </Tooltip>
  )
}
