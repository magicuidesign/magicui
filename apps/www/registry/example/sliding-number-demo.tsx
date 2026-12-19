"use client"

import { useState } from "react"
import { Minus, Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { SlidingNumber } from "@/registry/magicui/sliding-number"

export default function SlidingNumberDemo() {
  const [value, setValue] = useState(1249)

  return (
    <div className="flex flex-col items-center justify-center gap-6 py-6">
      <SlidingNumber
        value={value}
        prefix="$"
        thousandSeparator=","
        className="text-foreground text-6xl font-semibold tracking-tight sm:text-7xl"
      />
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setValue((current) => current - 100)}
        >
          -100
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Decrease value by 1"
          onClick={() => setValue((current) => current - 1)}
        >
          <Minus aria-hidden="true" className="size-4" />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Increase value by 1"
          onClick={() => setValue((current) => current + 1)}
        >
          <Plus aria-hidden="true" className="size-4" />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setValue((current) => current + 100)}
        >
          +100
        </Button>
      </div>
    </div>
  )
}
