"use client"

import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react"
import { useReducedMotion } from "motion/react"

import { Marquee } from "@/registry/magicui/marquee"

/** Size of one lamp cell in px. Everything on the panel sits on this grid. */
const PITCH = 5
const UP = "#3dff8f"
const DOWN = "#ff4b3e"

type Bitmap = boolean[][]

/** A 5x7 font. Each pair of hex digits is one column, with the top lamp first. */
const font: Record<string, string> = {
  "0": "3E5149453E",
  "1": "00427F4000",
  "2": "4261514946",
  "3": "2141454B31",
  "4": "1814127F10",
  "5": "2745454539",
  "6": "3C4A494930",
  "7": "0171090503",
  "8": "3649494936",
  "9": "064949291E",
  A: "7E1111117E",
  B: "7F49494936",
  C: "3E41414122",
  D: "7F4141221C",
  E: "7F49494941",
  F: "7F09090901",
  G: "3E4149497A",
  H: "7F0808087F",
  I: "00417F4100",
  J: "2040413F01",
  K: "7F08142241",
  L: "7F40404040",
  M: "7F020C027F",
  N: "7F0408107F",
  O: "3E4141413E",
  P: "7F09090906",
  Q: "3E4151215E",
  R: "7F09192946",
  S: "4649494931",
  T: "01017F0101",
  U: "3F4040403F",
  V: "1F2040201F",
  W: "3F4038403F",
  X: "6314081463",
  Y: "0708700807",
  Z: "6151494543",
  ".": "6060",
  ",": "5030",
  "-": "080808",
  "/": "2010080402",
  "%": "2313086462",
  "+": "08083E0808",
  "^": "2030383020",
  v: "040C1C0C04",
  " ": "0000",
}

function write(text: string): Bitmap {
  const columns = [...text].flatMap((letter) => [
    ...(font[letter].match(/../g) ?? [])
      .map((pair) => Number.parseInt(pair, 16))
      .filter((column) => column || letter === " "),
    0,
  ])
  return Array.from({ length: 7 }, (_, y) =>
    columns.map((column) => Math.floor(column / 2 ** y) % 2 === 1)
  )
}

/** Doubles a bitmap and rounds its diagonals (the Scale2x rule). */
function double(source: Bitmap): Bitmap {
  const at = (x: number, y: number) => source[y]?.[x] ?? false
  return Array.from({ length: source.length * 2 }, (_, y) =>
    Array.from({ length: source[0].length * 2 }, (_, x) => {
      const [cx, cy] = [Math.floor(x / 2), Math.floor(y / 2)]
      const near = at(cx + (x % 2 ? 1 : -1), cy)
      const far = at(cx + (x % 2 ? -1 : 1), cy)
      const beside = at(cx, cy + (y % 2 ? 1 : -1))
      const opposite = at(cx, cy + (y % 2 ? -1 : 1))
      return near === beside && near !== opposite && beside !== far
        ? near
        : at(cx, cy)
    })
  )
}

function trace(bitmap: Bitmap, left = 0, top = 0) {
  return bitmap
    .flatMap((row, y) =>
      row.map((lit, x) => (lit ? `M${left + x} ${top + y}h1v1h-1z` : ""))
    )
    .join("")
}

interface Quote {
  symbol: string
  price: string
  change: number
}

function layOut({ symbol, price, change }: Quote) {
  const rising = change >= 0
  const name = write(symbol)
  const move = write(`${rising ? "^" : "v"} ${Math.abs(change).toFixed(2)}%`)
  const big = double(write(price))
  const priceAt = Math.max(name[0].length, move[0].length) + 4
  const chartAt = priceAt + big[0].length + 3
  const seed = symbol.charCodeAt(0) + symbol.charCodeAt(1) * 3
  const heights = Array.from({ length: 30 }, (_, i) =>
    Math.round(
      7 +
        (rising ? 1 : -1) * (i / 29 - 0.5) * 8 +
        Math.sin(i * 0.55 + seed) * 2 +
        Math.sin(i * 1.7 + seed * 2) * 1.2
    )
  )
  return {
    tint: rising ? UP : DOWN,
    width: chartAt + heights.length + 14,
    name: trace(name),
    move: trace(move, 0, 9),
    price: trace(big, priceAt, 1),
    line: heights.map((h, i) => `M${chartAt + i} ${15 - h}h1v2h-1z`).join(""),
    fill: heights.map((h, i) => `M${chartAt + i} ${17 - h}h1V16h-1z`).join(""),
  }
}

const boards = [
  {
    name: "Commodities",
    tone: "#ffb224",
    quotes: [
      { symbol: "GOLD", price: "2,384.10", change: 0.42 },
      { symbol: "BRENT", price: "81.36", change: -1.18 },
      { symbol: "COFFEE", price: "241.75", change: 3.06 },
      { symbol: "SILVER", price: "29.48", change: 0.87 },
      { symbol: "WHEAT", price: "566.25", change: -0.54 },
      { symbol: "COPPER", price: "4.512", change: 1.33 },
    ],
    news: "COFFEE AT A FOUR YEAR HIGH ON DRY BRAZIL FORECAST   -   GOLD HOLDS NEAR RECORD   -   ",
  },
  {
    name: "Crypto",
    tone: "#74c7ff",
    quotes: [
      { symbol: "BTC", price: "97,410", change: 2.14 },
      { symbol: "ETH", price: "3,462.8", change: 1.67 },
      { symbol: "SOL", price: "188.92", change: -2.35 },
      { symbol: "LINK", price: "23.07", change: 4.48 },
      { symbol: "AVAX", price: "38.64", change: -0.91 },
      { symbol: "ADA", price: "0.8817", change: 0.36 },
    ],
    news: "NETWORK FEES FALL TO A TWO YEAR LOW   -   STAKED ETH PASSES 34 MILLION   -   ",
  },
  {
    name: "Currencies",
    tone: "#c3a6ff",
    quotes: [
      { symbol: "EUR/USD", price: "1.0842", change: 0.12 },
      { symbol: "USD/JPY", price: "154.31", change: -0.66 },
      { symbol: "GBP/USD", price: "1.2716", change: 0.28 },
      { symbol: "USD/CHF", price: "0.8893", change: -0.09 },
      { symbol: "AUD/USD", price: "0.6634", change: 0.51 },
      { symbol: "USD/SEK", price: "10.472", change: -0.37 },
    ],
    news: "YEN GAINS AS TOKYO SIGNALS HIGHER RATES   -   EURO STEADY BEFORE INFLATION DATA   -   ",
  },
].map(({ quotes, news, ...board }) => {
  const headline = write(news)
  const cells = quotes.map((quote) => ({ ...quote, ...layOut(quote) }))
  return {
    ...board,
    rows: [cells.slice(0, 3), cells.slice(3)],
    news: { text: news, path: trace(headline), width: headline[0].length },
  }
})

type Board = (typeof boards)[number]

/** Moves one lamp per step, so a character never lands between two lamps. */
function stepBy(lamps: number, perSecond: number) {
  return {
    "--gap": "0px",
    "--duration": `${lamps / perSecond}s`,
    "--steps": `steps(${lamps})`,
  } as CSSProperties
}

const track =
  "p-0 *:[animation-timing-function:var(--steps)] motion-reduce:*:[animation:none]"

function Screen({ tone, rows, news }: Board) {
  return (
    <div
      className="flex flex-col bg-[#2f2a25]"
      style={{ gap: PITCH * 4, paddingBlock: PITCH * 3 }}
    >
      {rows.map((row, i) => {
        const lamps = row.reduce((sum, { width }) => sum + width, 0)
        return (
          <Marquee
            key={row[0].symbol}
            pauseOnHover
            className={track}
            style={stepBy(lamps, i ? 20 : 27)}
          >
            {row.map((quote) => (
              <svg
                key={quote.symbol}
                role="img"
                aria-label={`${quote.symbol} ${quote.price}, ${quote.change}%`}
                width={quote.width * PITCH}
                height={16 * PITCH}
                viewBox={`0 0 ${quote.width} 16`}
                shapeRendering="crispEdges"
                className="shrink-0"
              >
                <path d={quote.name} fill={tone} />
                <path d={quote.price} fill="#fff4e2" />
                <path d={quote.move + quote.line} fill={quote.tint} />
                <path d={quote.fill} fill={quote.tint} opacity=".3" />
              </svg>
            ))}
          </Marquee>
        )
      })}
      <Marquee pauseOnHover className={track} style={stepBy(news.width, 34)}>
        <svg
          role="img"
          aria-label={news.text}
          width={news.width * PITCH}
          height={7 * PITCH}
          viewBox={`0 0 ${news.width} 7`}
          shapeRendering="crispEdges"
          className="shrink-0"
        >
          <path d={news.path} fill={tone} />
        </svg>
      </Marquee>
    </div>
  )
}

export default function MarqueeLed() {
  const panel = useRef<HTMLDivElement>(null)
  const name = useId()
  const still = useReducedMotion()
  const [shown, setShown] = useState([boards[0]])
  const board = shown[shown.length - 1]

  // A bar of lit lamps crosses the panel and leaves the new board behind it.
  useLayoutEffect(() => {
    if (shown.length < 2 || still || !panel.current) return
    const timing = {
      duration: 850,
      easing: `steps(${Math.round(panel.current.offsetWidth / PITCH)})`,
    }
    const wipe = panel.current
      .querySelector("[data-top=true]")
      ?.animate(
        [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }],
        timing
      )
    const bar = panel.current.querySelector("[data-bar]")?.animate(
      [
        { transform: "translateX(0)", opacity: 1 },
        { transform: "translateX(100%)", opacity: 1 },
      ],
      timing
    )
    return () => {
      wipe?.cancel()
      bar?.cancel()
    }
  }, [shown, still])

  return (
    <div
      className="w-full max-w-[740px]"
      style={{ "--tone": board.tone } as CSSProperties}
    >
      <div className="relative isolate rounded-[16px] bg-[linear-gradient(#3a3a3e,#141416_12%,#0c0c0e_88%,#2a2a2d)] p-2.5 shadow-[0_0_0_1px_#000,0_1px_0_1px_#ffffff33,0_24px_40px_-18px_#00000080] dark:shadow-[0_0_0_1px_#000,inset_0_1px_0_#ffffff40,inset_0_0_0_1px_#ffffff1f]">
        <div
          aria-hidden="true"
          className="absolute inset-x-10 -bottom-7 -z-10 h-14 rounded-full bg-(--tone) opacity-35 blur-2xl transition-colors duration-700 dark:opacity-25"
        />
        <div
          ref={panel}
          className="relative mx-auto overflow-hidden rounded-[3px] bg-[#2f2a25]"
          style={{ width: `round(down, 100%, ${PITCH}px)` }}
        >
          <div className="grid *:col-start-1 *:row-start-1 *:min-w-0">
            {shown.map((item) => (
              <div
                key={item.name}
                data-top={item === board}
                aria-hidden={item !== board}
                className="isolate"
              >
                <Screen {...item} />
              </div>
            ))}
          </div>
          <div
            data-bar
            aria-hidden="true"
            className="absolute inset-0 opacity-0"
          >
            <div className="absolute inset-y-0 -left-[90px] w-[95px] bg-[linear-gradient(90deg,transparent,var(--tone)_85%,#fff_95%)]" />
          </div>
          {/* The mask over the lamps. It stays a little clear, so light bleeds. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundSize: `${PITCH}px ${PITCH}px`,
              backgroundImage:
                "radial-gradient(circle,transparent 1.7px,#09090ac7 2.15px,#09090aeb 3.5px)",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(105deg,#ffffff12,#ffffff05_32%,transparent_32.2%)] shadow-[inset_0_2px_10px_#000]"
          />
        </div>
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 px-1">
        <fieldset className="flex gap-5">
          <legend className="sr-only">Market</legend>
          {boards.map((item) => (
            <label
              key={item.name}
              className="text-muted-foreground has-checked:text-foreground cursor-pointer rounded-[4px] py-1 text-[14px] font-medium tracking-[-0.01em] transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-[#ffb224]"
            >
              <input
                type="radio"
                name={name}
                className="sr-only"
                checked={item === board}
                onChange={() => setShown([board, item])}
              />
              {item.name}
            </label>
          ))}
        </fieldset>
        <span className="text-muted-foreground text-[13px]">
          Delayed 15 min
        </span>
      </div>
    </div>
  )
}
