"use client"

import {
  useEffect,
  useMemo,
  useRef,
  type ComponentPropsWithoutRef,
} from "react"
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
  type SpringOptions,
} from "motion/react"

import { cn } from "@/lib/utils"

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const

const DEFAULT_SPRING: SpringOptions = {
  stiffness: 260,
  damping: 24,
  mass: 0.4,
}

const PRESENCE_TRANSITION = {
  duration: 0.2,
  ease: "easeOut",
} as const

const PLAIN_NUMBER_FORMATTER = new Intl.NumberFormat("en-US", {
  useGrouping: false,
  maximumFractionDigits: 20,
})

type Token =
  | {
      type: "digit"
      key: string
      digit: number
    }
  | {
      type: "separator"
      key: string
      char: string
    }

export interface SlidingNumberProps extends Omit<
  ComponentPropsWithoutRef<"span">,
  "children"
> {
  value: number
  padStart?: boolean | number
  decimalPlaces?: number
  decimalSeparator?: string
  thousandSeparator?: boolean | string
  prefix?: string
  suffix?: string
  transition?: SpringOptions
}

interface ParsedNumber {
  isNegative: boolean
  absValue: number
  tokens: Token[]
  accessibleText: string
}

function parseNumber({
  value,
  padStart,
  decimalPlaces,
  decimalSeparator,
  thousandSeparator,
  prefix,
  suffix,
}: {
  value: number
  padStart: boolean | number
  decimalPlaces?: number
  decimalSeparator: string
  thousandSeparator: boolean | string
  prefix: string
  suffix: string
}): ParsedNumber {
  const safeValue = Number.isFinite(value) ? value : 0
  const rawAbs = Math.abs(safeValue)

  let formattedAbs: string
  let normalizedAbs: number

  if (decimalPlaces !== undefined && Number.isFinite(decimalPlaces)) {
    const places = Math.max(0, Math.min(20, Math.floor(decimalPlaces)))
    formattedAbs = rawAbs.toFixed(places)
    normalizedAbs = Number(formattedAbs)
  } else {
    formattedAbs = PLAIN_NUMBER_FORMATTER.format(rawAbs)
    normalizedAbs = rawAbs
  }

  const isNegative = safeValue < 0 && normalizedAbs > 0
  const [rawInteger = "0", rawDecimal = ""] = formattedAbs.split(".")

  let minIntegerDigits = 0
  if (padStart === true) {
    minIntegerDigits = 2
  } else if (typeof padStart === "number" && Number.isFinite(padStart)) {
    minIntegerDigits = Math.max(0, Math.floor(padStart))
  }

  const paddedInteger =
    minIntegerDigits > 0
      ? rawInteger.padStart(minIntegerDigits, "0")
      : rawInteger

  let resolvedThousandSeparator = ""
  if (thousandSeparator === true) {
    resolvedThousandSeparator = ","
  } else if (typeof thousandSeparator === "string") {
    resolvedThousandSeparator = thousandSeparator
  }

  const tokens: Token[] = []
  let groupedInteger = ""
  const intLength = paddedInteger.length

  for (let i = 0; i < intLength; i += 1) {
    const char = paddedInteger.charAt(i)
    const placeFromRight = intLength - 1 - i

    tokens.push({
      type: "digit",
      key: `int-${placeFromRight}`,
      digit: Number.parseInt(char, 10),
    })
    groupedInteger += char

    if (
      resolvedThousandSeparator &&
      placeFromRight > 0 &&
      placeFromRight % 3 === 0
    ) {
      tokens.push({
        type: "separator",
        key: `sep-${placeFromRight}`,
        char: resolvedThousandSeparator,
      })
      groupedInteger += resolvedThousandSeparator
    }
  }

  if (rawDecimal.length > 0) {
    tokens.push({
      type: "separator",
      key: "decimal-point",
      char: decimalSeparator,
    })

    for (let i = 0; i < rawDecimal.length; i += 1) {
      tokens.push({
        type: "digit",
        key: `dec-${i}`,
        digit: Number.parseInt(rawDecimal.charAt(i), 10),
      })
    }
  }

  const sign = isNegative ? "-" : ""
  const decimalPart =
    rawDecimal.length > 0 ? `${decimalSeparator}${rawDecimal}` : ""
  const accessibleText = `${sign}${prefix}${groupedInteger}${decimalPart}${suffix}`

  return {
    isNegative,
    absValue: normalizedAbs,
    tokens,
    accessibleText,
  }
}

interface DigitFaceProps {
  number: number
  spring: MotionValue<number>
}

function DigitFace({ number, spring }: DigitFaceProps) {
  const y = useTransform(spring, (latest) => {
    const placeValue = ((latest % 10) + 10) % 10
    let offset = (10 + number - placeValue) % 10
    if (offset > 5) {
      offset -= 10
    }
    return `${offset * 110}%`
  })

  return (
    <motion.span
      style={{ y }}
      className="absolute inset-0 flex items-center justify-center"
    >
      {number}
    </motion.span>
  )
}

interface DigitColumnProps {
  digit: number
  absValue: number
  transition: SpringOptions
}

function DigitColumn({ digit, absValue, transition }: DigitColumnProps) {
  const prevStateRef = useRef({ digit, absValue })
  const targetRef = useRef(digit)
  const spring = useSpring(digit, transition)

  useEffect(() => {
    const prev = prevStateRef.current
    if (prev.digit === digit && prev.absValue === absValue) {
      return
    }

    let delta = 0
    if (digit !== prev.digit) {
      if (absValue > prev.absValue) {
        delta = (digit - prev.digit + 10) % 10
      } else if (absValue < prev.absValue) {
        delta = -((prev.digit - digit + 10) % 10)
      } else {
        const diff = digit - prev.digit
        if (diff > 5) {
          delta = diff - 10
        } else if (diff < -5) {
          delta = diff + 10
        } else {
          delta = diff
        }
      }
    }

    targetRef.current += delta
    prevStateRef.current = { digit, absValue }
    spring.set(targetRef.current)
  }, [digit, absValue, spring])

  return (
    <span className="relative inline-flex items-center justify-center overflow-y-clip">
      <span className="invisible select-none">0</span>
      {DIGITS.map((number) => (
        <DigitFace key={number} number={number} spring={spring} />
      ))}
    </span>
  )
}

export function SlidingNumber({
  value,
  padStart = false,
  decimalPlaces,
  decimalSeparator = ".",
  thousandSeparator = false,
  prefix = "",
  suffix = "",
  transition = DEFAULT_SPRING,
  className,
  ...props
}: SlidingNumberProps) {
  const prefersReducedMotion = useReducedMotion()

  const { isNegative, absValue, tokens, accessibleText } = useMemo(
    () =>
      parseNumber({
        value,
        padStart,
        decimalPlaces,
        decimalSeparator,
        thousandSeparator,
        prefix,
        suffix,
      }),
    [
      value,
      padStart,
      decimalPlaces,
      decimalSeparator,
      thousandSeparator,
      prefix,
      suffix,
    ]
  )

  if (prefersReducedMotion) {
    return (
      <span
        className={cn(
          "inline-flex items-center leading-[1.1] tabular-nums",
          className
        )}
        {...props}
      >
        {accessibleText}
      </span>
    )
  }

  return (
    <span
      className={cn(
        "inline-flex items-center leading-[1.1] tabular-nums",
        className
      )}
      {...props}
    >
      <span className="sr-only">{accessibleText}</span>
      <span aria-hidden="true" className="inline-flex items-center">
        <AnimatePresence initial={false}>
          {isNegative && (
            <motion.span
              key="minus-sign"
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: "auto" }}
              exit={{ opacity: 0, width: 0 }}
              transition={PRESENCE_TRANSITION}
              className="inline-flex items-center overflow-hidden"
            >
              -
            </motion.span>
          )}
        </AnimatePresence>
        {prefix && <span className="inline-flex items-center">{prefix}</span>}
        <AnimatePresence initial={false}>
          {tokens.map((token) => (
            <motion.span
              key={token.key}
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: "auto" }}
              exit={{ opacity: 0, width: 0 }}
              transition={PRESENCE_TRANSITION}
              className="inline-flex items-center overflow-hidden"
            >
              {token.type === "digit" ? (
                <DigitColumn
                  digit={token.digit}
                  absValue={absValue}
                  transition={transition}
                />
              ) : (
                token.char
              )}
            </motion.span>
          ))}
        </AnimatePresence>
        {suffix && <span className="inline-flex items-center">{suffix}</span>}
      </span>
    </span>
  )
}
