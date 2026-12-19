"use client"

import { useState } from "react"
import { Minus, Plus } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { SlidingNumber } from "@/registry/magicui/sliding-number"

type BillingCycle = "monthly" | "annual"

const RATE_PER_SEAT: Record<BillingCycle, number> = {
  monthly: 29,
  annual: 23,
}

export default function SlidingNumberPricingDemo() {
  const [billing, setBilling] = useState<BillingCycle>("monthly")
  const [seats, setSeats] = useState(5)

  const monthlyTotal = RATE_PER_SEAT[billing] * seats

  return (
    <div className="bg-background flex w-full max-w-sm flex-col gap-6 rounded-xl border p-6">
      <div className="flex items-center justify-between">
        <span className="text-foreground text-sm font-medium">Pro Team</span>
        <div
          role="group"
          aria-label="Billing cycle"
          className="bg-muted inline-flex items-center rounded-full p-0.5 text-xs"
        >
          <button
            type="button"
            aria-pressed={billing === "monthly"}
            onClick={() => setBilling("monthly")}
            className={cn(
              "rounded-full px-3 py-1 font-medium transition-colors",
              billing === "monthly"
                ? "bg-background text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Monthly
          </button>
          <button
            type="button"
            aria-pressed={billing === "annual"}
            onClick={() => setBilling("annual")}
            className={cn(
              "rounded-full px-3 py-1 font-medium transition-colors",
              billing === "annual"
                ? "bg-background text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Annual
          </button>
        </div>
      </div>

      <div className="flex items-baseline gap-1.5">
        <SlidingNumber
          value={monthlyTotal}
          prefix="$"
          thousandSeparator=","
          className="text-foreground text-5xl font-semibold tracking-tight"
        />
        <span className="text-muted-foreground text-sm">/ month</span>
      </div>

      <div className="flex items-center justify-between border-t pt-4">
        <div className="flex flex-col">
          <span className="text-foreground text-sm font-medium">Seats</span>
          <span className="text-muted-foreground text-xs">
            ${RATE_PER_SEAT[billing]} per seat
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="size-8"
            aria-label="Remove seat"
            disabled={seats <= 1}
            onClick={() => setSeats((current) => Math.max(1, current - 1))}
          >
            <Minus aria-hidden="true" className="size-3.5" />
          </Button>
          <SlidingNumber
            value={seats}
            padStart
            className="text-foreground w-7 justify-center text-sm font-medium"
          />
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="size-8"
            aria-label="Add seat"
            disabled={seats >= 50}
            onClick={() => setSeats((current) => Math.min(50, current + 1))}
          >
            <Plus aria-hidden="true" className="size-3.5" />
          </Button>
        </div>
      </div>
    </div>
  )
}
