"use client"

import { useId, useLayoutEffect, useRef, useState, type ReactNode } from "react"
import {
  animate,
  useReducedMotion,
  type AnimationPlaybackControls,
} from "motion/react"

import { cn } from "@/lib/utils"
import { Marquee } from "@/registry/magicui/marquee"

interface Field {
  y: number
  key: string
  label?: string
  value: string
  json?: string
  /** A graphic is drawn by the art of the page, and read as one tall field. */
  size?: "title" | "total" | "graphic"
}

interface Doc {
  file: string
  width: number
  paper: string
  art: ReactNode
  fields: Field[]
}

const bars = [3, 1, 2, 1, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1]

function Barcode({ className }: { className?: string }) {
  return (
    <div className={cn("absolute flex justify-between", className)}>
      {bars.map((width, i) => (
        <span key={i} className="bg-zinc-900" style={{ width: width * 1.3 }} />
      ))}
    </div>
  )
}

const docs: Doc[] = [
  {
    file: "invoice",
    width: 214,
    paper: "rounded-[3px]",
    art: (
      <>
        <div className="absolute top-5 right-4 size-6 rounded-full border-[5px] border-[#1f5eff] border-r-transparent" />
        <div className="absolute inset-x-4 top-[132px] h-px bg-zinc-200" />
        <div className="absolute inset-x-4 top-[232px] h-px bg-zinc-900" />
      </>
    ),
    fields: [
      { y: 18, key: "vendor", value: "Norrland Paper", size: "title" },
      { y: 58, key: "number", label: "Invoice", value: "NP-20418" },
      { y: 80, key: "issued", label: "Issued", value: "12 Mar 2026" },
      { y: 102, key: "due", label: "Due", value: "11 Apr 2026" },
      {
        y: 144,
        key: "stock",
        label: "Cotton stock",
        value: "€640.00",
        json: "640",
      },
      {
        y: 166,
        key: "foil",
        label: "Foil stamping",
        value: "€385.00",
        json: "385",
      },
      {
        y: 188,
        key: "vat",
        label: "VAT 25%",
        value: "€256.25",
        json: "256.25",
      },
      {
        y: 246,
        key: "total",
        label: "Total",
        value: "€1,281.25",
        json: "1281.25",
        size: "total",
      },
    ],
  },
  {
    file: "receipt",
    width: 172,
    paper:
      "font-mono tracking-[-0.04em] bg-[#fffdf8] [mask:conic-gradient(from_-45deg_at_bottom,#0000,#000_1deg_89deg,#0000_90deg)_50%/10px_100%]",
    art: (
      <>
        <div className="absolute inset-x-4 top-[58px] border-t border-dashed border-zinc-400" />
        <div className="absolute inset-x-4 top-[160px] border-t border-dashed border-zinc-400" />
        <Barcode className="inset-x-6 bottom-6 h-9" />
      </>
    ),
    fields: [
      { y: 18, key: "store", value: "Café Lumen", size: "title" },
      {
        y: 70,
        key: "flat_white",
        label: "2 Flat white",
        value: "9.00",
        json: "9.00",
      },
      {
        y: 92,
        key: "cardamom_bun",
        label: "1 Cardamom bun",
        value: "4.50",
        json: "4.50",
      },
      { y: 114, key: "tip", label: "Tip", value: "2.00", json: "2.00" },
      { y: 136, key: "card", label: "Visa", value: "··4417", json: '"4417"' },
      {
        y: 176,
        key: "total",
        label: "Total",
        value: "$15.50",
        json: "15.50",
        size: "total",
      },
      { y: 224, key: "barcode", value: "0417-22", size: "graphic" },
    ],
  },
  {
    file: "waybill",
    width: 214,
    paper: "rounded-[3px]",
    art: (
      <>
        <div className="absolute inset-2 rounded-[2px] border-2 border-zinc-900" />
        <div className="absolute inset-x-2 top-[52px] h-0.5 bg-zinc-900" />
        <div className="absolute inset-x-2 top-[190px] h-0.5 bg-zinc-900" />
        <div className="absolute top-[15px] right-4 grid size-[30px] place-items-center bg-zinc-900 text-[17px] font-bold text-white">
          2
        </div>
        <Barcode className="inset-x-6 bottom-6 h-14" />
      </>
    ),
    fields: [
      { y: 18, key: "carrier", value: "Halcyon Air", size: "title" },
      { y: 64, key: "tracking", label: "Tracking", value: "HA 7702 184" },
      { y: 86, key: "from", label: "From", value: "Rotterdam" },
      { y: 108, key: "to", label: "To", value: "Osaka" },
      {
        y: 130,
        key: "weight_kg",
        label: "Weight",
        value: "18.4 kg",
        json: "18.4",
      },
      { y: 152, key: "pieces", label: "Pieces", value: "3", json: "3" },
      { y: 208, key: "barcode", value: "HA7702184", size: "graphic" },
    ],
  },
  {
    file: "statement",
    width: 214,
    paper: "rounded-[3px]",
    art: (
      <>
        <div className="absolute inset-x-0 top-0 h-1.5 rounded-t-[3px] bg-[#0b8f63]" />
        <div className="absolute inset-x-4 bottom-4 flex h-[64px] items-end gap-1.5 border-b border-zinc-300">
          {[38, 52, 46, 64, 58, 82, 70, 96].map((height) => (
            <span
              key={height}
              className="flex-1 bg-[#0b8f63]/25 last:bg-[#0b8f63]"
              style={{ height: `${height}%` }}
            />
          ))}
        </div>
      </>
    ),
    fields: [
      { y: 18, key: "utility", value: "Verde Energy", size: "title" },
      { y: 58, key: "account", label: "Account", value: "8840-221" },
      { y: 80, key: "period", label: "Period", value: "Feb 2026" },
      {
        y: 102,
        key: "usage_kwh",
        label: "Usage",
        value: "312 kWh",
        json: "312",
      },
      { y: 124, key: "rate", label: "Rate", value: "$0.21", json: "0.21" },
      {
        y: 158,
        key: "balance",
        label: "Balance",
        value: "$65.52",
        json: "65.52",
        size: "total",
      },
      {
        y: 208,
        key: "history",
        value: "8 months",
        json: "[21, 28, 25, 34]",
        size: "graphic",
      },
    ],
  },
]

const formats = ["JSON", "Fields", "Table"] as const
type Format = (typeof formats)[number]

const line = "absolute flex h-5 items-center justify-between whitespace-nowrap"

function Paper({ doc }: { doc: Doc }) {
  return (
    <div
      className={cn(
        "relative h-full bg-white text-[11.5px] text-zinc-900 dark:brightness-95",
        doc.paper
      )}
    >
      {doc.art}
      {doc.fields
        .filter(({ size }) => size !== "graphic")
        .map(({ y, key, label, value, size }) => (
          <div key={key} style={{ top: y }} className={cn(line, "inset-x-4")}>
            {label && <span className="text-zinc-500">{label}</span>}
            <span
              className={cn(
                size && "font-semibold tracking-[-0.03em]",
                size === "title" && "text-[16px]",
                size === "total" && "text-[18px]"
              )}
            >
              {value}
            </span>
          </div>
        ))}
    </div>
  )
}

/** The boxes that the reader draws on a page just before it meets the beam. */
function Detection({ doc }: { doc: Doc }) {
  return (
    <div className="relative h-full">
      {doc.fields.map(({ y, key, size }) => (
        <div
          key={key}
          style={{ top: y }}
          data-size={size}
          className="absolute inset-x-2.5 h-5 rounded-[4px] bg-[#3d6bff]/14 shadow-[inset_0_0_0_1px_#3d6bffb3] data-[size=graphic]:h-[68px]"
        />
      ))}
    </div>
  )
}

function Output({ doc, format }: { doc: Doc; format: Format }) {
  return (
    <div
      className={cn(
        "relative h-full overflow-hidden rounded-[10px] font-mono text-[11.5px] tracking-[-0.03em]",
        format === "JSON" &&
          "bg-[#0e1016] text-[#7e869c] shadow-[inset_0_0_0_1px_#ffffff14]",
        format === "Fields" && "bg-[#eef2ff] dark:bg-[#10152a]",
        format === "Table" &&
          "bg-white shadow-[inset_0_0_0_1px_#e4e4e7] dark:bg-[#17171a] dark:shadow-[inset_0_0_0_1px_#2e2e33]"
      )}
    >
      {format === "JSON" && (
        <>
          <span className="absolute top-1 left-3">{"{"}</span>
          <span className="absolute bottom-2 left-3">{"}"}</span>
        </>
      )}
      {doc.fields.map(({ y, key, value, json }) => (
        <div
          key={key}
          style={{ top: y }}
          className={cn(
            line,
            format === "JSON" && "left-6",
            format === "Fields" &&
              "inset-x-2.5 rounded-[5px] bg-white px-1.5 shadow-[0_1px_2px_#1e3a8a26] dark:bg-[#1d2547]",
            format === "Table" &&
              "inset-x-0 h-[22px] border-b border-zinc-200 px-3 dark:border-[#2e2e33]"
          )}
        >
          <span
            className={cn(
              format === "JSON" && "text-[#8fb0ff]",
              format === "Fields" && "text-[#3d6bff] dark:text-[#8fa9ff]",
              format === "Table" && "text-zinc-500"
            )}
          >
            {format === "JSON" ? `"${key}"` : key}
          </span>
          {format === "JSON" ? (
            <span>
              :&nbsp;
              <span className={json ? "text-[#ffb86b]" : "text-[#7ee2a8]"}>
                {json ?? `"${value}"`}
              </span>
              ,
            </span>
          ) : (
            <span className="text-zinc-900 dark:text-zinc-100">{value}</span>
          )}
        </div>
      ))}
    </div>
  )
}

function Line({ children }: { children: (doc: Doc) => ReactNode }) {
  return (
    <Marquee
      reverse
      repeat={2}
      className="h-full items-center p-0 [--duration:24s] [--gap:28px]"
    >
      {docs.map((doc) => (
        <div key={doc.file} style={{ width: doc.width }} className="h-[292px]">
          {children(doc)}
        </div>
      ))}
    </Marquee>
  )
}

const OPEN = "inset(0 0% 0 50%)"

export default function MarqueeScanner() {
  const stage = useRef<HTMLDivElement>(null)
  const surge = useRef<AnimationPlaybackControls>(null)
  const name = useId()
  const still = useReducedMotion()
  // The last format is on top. Older ones stay below it until the wipe ends.
  const [stack, setStack] = useState<Format[]>(["Table", "Fields", "JSON"])
  const [changes, setChanges] = useState(0)
  const active = stack[2]

  useLayoutEffect(() => {
    if (!changes || still || !stage.current) return
    const top = stage.current.querySelector("[data-active=true]")
    const beam = stage.current.querySelector("[data-beam]")
    top?.animate([{ clipPath: "inset(0 50% 0 50%)" }, { clipPath: OPEN }], {
      duration: 900,
      easing: "cubic-bezier(.5,0,.15,1)",
    })
    beam?.animate(
      [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 0 }],
      {
        duration: 1300,
        easing: "ease-out",
      }
    )
    // All layers share one rate per frame, so paper and data stay aligned.
    const tracks = stage.current
      .getAnimations({ subtree: true })
      .filter((track) => track instanceof CSSAnimation)
    surge.current?.stop()
    surge.current = animate(tracks[0]?.playbackRate ?? 1, [null, 5, 1], {
      duration: 1.7,
      times: [0, 0.25, 1],
      ease: ["easeOut", "easeInOut"],
      onUpdate: (rate) => {
        for (const track of tracks) track.playbackRate = rate
      },
    })
  }, [changes, still])

  return (
    <div className="flex w-full max-w-3xl flex-col items-center">
      <div
        ref={stage}
        className="relative h-[336px] w-full mask-x-from-88% mask-x-to-100%"
      >
        <div className="absolute inset-0 drop-shadow-[0_8px_14px_#18181b24] [clip-path:inset(0_50%_0_0)] dark:drop-shadow-none">
          <Line>{(doc) => <Paper doc={doc} />}</Line>
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-0 [mask-image:linear-gradient(90deg,transparent_calc(50%-120px),#000_calc(50%-60px),#000_50%,transparent_50%)]"
        >
          <Line>{(doc) => <Detection doc={doc} />}</Line>
        </div>
        {formats.map((format) => (
          <div
            key={format}
            aria-hidden={format !== active}
            data-active={format === active}
            style={{ clipPath: OPEN, zIndex: stack.indexOf(format) }}
            className="absolute inset-0"
          >
            <Line>{(doc) => <Output doc={doc} format={format} />}</Line>
          </div>
        ))}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-1/2 z-10 w-0"
        >
          <div className="absolute inset-y-0 right-0 w-28 bg-linear-to-l from-[#3d6bff]/35 to-transparent mask-y-from-70% mask-y-to-100%" />
          <div className="absolute inset-y-0 left-0 w-16 bg-linear-to-r from-[#3d6bff]/45 to-transparent mask-y-from-70% mask-y-to-100%" />
          <div
            data-beam
            className="absolute inset-y-0 -left-40 w-80 bg-[radial-gradient(closest-side,#a9c0ff,#3d6bff80_35%,transparent)] opacity-0"
          />
          <div className="absolute inset-y-0 -left-px w-0.5 bg-[linear-gradient(transparent,#7d9dff_12%,#fff_40%,#fff_60%,#7d9dff_90%,#3d6bff)] shadow-[0_0_6px_1px_#3d6bff,0_0_18px_2px_#3d6bff99]" />
        </div>
      </div>
      <fieldset className="relative flex rounded-full bg-zinc-100 p-1 shadow-[inset_0_0_0_1px_#0000000f] dark:bg-zinc-900 dark:shadow-[inset_0_0_0_1px_#ffffff1a]">
        <legend className="sr-only">Output format</legend>
        {formats.map((format) => (
          <label
            key={format}
            className="text-muted-foreground has-checked:text-foreground relative cursor-pointer rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors has-checked:bg-white has-checked:shadow-[0_1px_2px_#0000002e] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-[#3d6bff] dark:has-checked:bg-zinc-700"
          >
            <input
              type="radio"
              name={name}
              className="sr-only"
              checked={format === active}
              onChange={() => {
                setStack([...stack.filter((item) => item !== format), format])
                setChanges(changes + 1)
              }}
            />
            {format}
          </label>
        ))}
      </fieldset>
    </div>
  )
}
