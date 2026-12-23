"use client"

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type MouseEvent,
} from "react"
import {
  ArrowUp,
  Code2,
  LineChart,
  PenLine,
  Plane,
  Plus,
  SquarePen,
  Utensils,
  type LucideIcon,
} from "lucide-react"
import {
  animate,
  AnimatePresence,
  motion,
  useReducedMotion,
  type AnimationPlaybackControls,
} from "motion/react"

import { cn } from "@/lib/utils"
import { Marquee } from "@/registry/magicui/marquee"

interface Message {
  text: string
  reply: string
}

interface Prompt extends Message {
  icon: LucideIcon
  tone: string
}

interface Flight {
  text: string
  from: [number, number]
  to: [number, number]
  width: number
}

const write = { icon: PenLine, tone: "text-[#c2688f] dark:text-[#e59bbb]" }
const code = { icon: Code2, tone: "text-[#4f74d9] dark:text-[#93b0ff]" }
const data = { icon: LineChart, tone: "text-[#3c9270] dark:text-[#7fd1b0]" }
const travel = { icon: Plane, tone: "text-[#8465cf] dark:text-[#bba4f5]" }
const food = { icon: Utensils, tone: "text-[#c9782e] dark:text-[#f0b077]" }

const rows: Prompt[][] = [
  [
    {
      ...travel,
      text: "Plan three slow days in Lisbon",
      reply:
        "Stay in Graça and keep one hill per day. Start Friday at the Feira da Ladra, take lunch by the river, then follow the 28 tram line home on foot.",
    },
    {
      ...write,
      text: "Rewrite this email to sound warmer",
      reply:
        "Open with thanks, not the request. Then ask for one thing, give a clear date, and end with a line only you could have written.",
    },
    {
      ...data,
      text: "Explain why March churn went up",
      reply:
        "Most of it is one cohort. Customers who joined in the January sale left at twice the usual rate, and everyone else stayed level.",
    },
    {
      ...code,
      text: "Find the bug in this React hook",
      reply:
        "The effect reads count, but count is not in the dependency list. Every tick sees the first value, so the timer never moves past one.",
    },
  ],
  [
    {
      ...food,
      text: "Cook dinner with what is in my fridge",
      reply:
        "Eggs, leeks and old bread make a good strata. Soften the leeks slowly in butter, soak the bread, then bake it all for 35 minutes.",
    },
    {
      ...code,
      text: "Turn this script into a small CLI",
      reply:
        "Two commands are enough: sync and status. Read the folder from the first argument, and print one line for each file that changes.",
    },
    {
      ...write,
      text: "Name a podcast about old maps",
      reply:
        "Try Terra Almost. It is short, easy to say, and it hints at the best part of old maps: the places they got wrong.",
    },
    {
      ...travel,
      text: "Pack for a week with one small bag",
      reply:
        "Choose one colour and two layers. Three shirts, one knit, one shell and a pair of shoes that can manage both rain and dinner.",
    },
  ],
  [
    {
      ...data,
      text: "Chart our signups by country",
      reply:
        "Germany passed the UK in week nine. I would show the top five as lines and put the other countries in one quiet grey band.",
    },
    {
      ...write,
      text: "Draft a toast for my sister's wedding",
      reply:
        "Begin with the summer she taught you to swim. Keep it under two minutes, and turn to her partner before you raise the glass.",
    },
    {
      ...food,
      text: "Teach me to bake a proper sourdough",
      reply:
        "Feed the starter the night before. When it doubles in four hours it is ready, and the rest is patience, salt and a very hot pot.",
    },
    {
      ...code,
      text: "Write tests for the checkout flow",
      reply:
        "Cover the paths that lose money first: an expired card, a double click on Pay, and a coupon that runs out during payment.",
    },
  ],
]

const fallback =
  "Good place to start. Tell me who it is for, and I will write a first version that we can cut down together."

/** Slides a row until the focused pill is in the middle. */
function bringIntoView(event: FocusEvent<HTMLButtonElement>) {
  const track = event.target.parentElement
  const row = track?.parentElement
  if (!track || !row || !event.target.matches(":focus-visible")) return
  const pill = event.target.getBoundingClientRect()
  const box = row.getBoundingClientRect()
  const away = pill.left + pill.width / 2 - box.left - box.width / 2
  if (Math.abs(away) < box.width / 2 - pill.width) return
  const loop =
    track.offsetWidth + Number.parseFloat(getComputedStyle(row).columnGap)
  const moved = track.getBoundingClientRect().left - box.left - away
  const progress = Math.min(1, Math.max(0, -moved / loop))
  for (const item of [...row.children].flatMap((el) => el.getAnimations())) {
    const { duration, direction } = item.effect?.getComputedTiming() ?? {}
    item.currentTime =
      Number(duration) *
      (direction === "reverse" ? Math.min(0.9999, 1 - progress) : progress)
  }
}

export default function MarqueePrompts() {
  const root = useRef<HTMLDivElement>(null)
  const field = useRef<HTMLInputElement>(null)
  const pacing = useRef<AnimationPlaybackControls>(null)
  const still = useReducedMotion()
  const [draft, setDraft] = useState("")
  const [sent, setSent] = useState<Message | null>(null)
  const [flight, setFlight] = useState<Flight | null>(null)
  const calm = Boolean(draft || flight)
  const hint = sent ? "Ask a follow-up" : "Ask anything"

  // Copies are hidden from screen readers, so the Tab key must skip them too.
  useEffect(() => {
    const copies = root.current?.querySelectorAll<HTMLElement>(
      "[aria-hidden=true] > button"
    )
    for (const button of copies ?? []) button.tabIndex = -1
  }, [])

  useEffect(() => {
    const tracks = (
      root.current?.getAnimations({ subtree: true }) ?? []
    ).filter(
      (item) => item instanceof CSSAnimation && item.animationName === "marquee"
    )
    pacing.current?.stop()
    pacing.current = animate(tracks[0]?.playbackRate ?? 1, calm ? 0.12 : 1, {
      duration: 0.9,
      onUpdate: (rate) => {
        for (const track of tracks) track.playbackRate = rate
      },
    })
  }, [calm])

  function pick(event: MouseEvent<HTMLButtonElement>, text: string) {
    const label = event.currentTarget.querySelector("[data-label]")
    if (!root.current || !field.current || !label) return
    if (still) {
      setDraft(text)
      return
    }
    const origin = root.current.getBoundingClientRect()
    const start = label.getBoundingClientRect()
    const end = field.current.getBoundingClientRect()
    label.animate(
      [{ opacity: 0 }, { opacity: 0, offset: 0.75 }, { opacity: 1 }],
      1600
    )
    setDraft("")
    setFlight({
      text,
      from: [start.left - origin.left, start.top - origin.top],
      to: [
        end.left - origin.left,
        end.top - origin.top + (end.height - 24) / 2,
      ],
      width: end.width,
    })
  }

  function land() {
    if (!flight) return
    setDraft(flight.text)
    setFlight(null)
    if (matchMedia("(pointer: fine)").matches) {
      field.current?.focus({ preventScroll: true })
    }
  }

  return (
    <div
      ref={root}
      className={cn(
        "relative isolate w-full max-w-[720px] transition-[translate] duration-700 ease-[cubic-bezier(.2,.7,.2,1)] motion-reduce:transition-none",
        !sent && "-translate-y-6"
      )}
    >
      <div className="relative mx-auto grid h-[196px] max-w-[600px] *:col-start-1 *:row-start-1 sm:h-[136px]">
        <AnimatePresence initial={false}>
          {sent ? (
            <motion.div
              key={sent.text}
              aria-live="polite"
              exit={{ opacity: 0, transition: { duration: still ? 0 : 0.15 } }}
              className="flex flex-col justify-end gap-3 text-[14px] leading-[21px] tracking-[-0.01em] sm:text-[15px] sm:leading-[23px]"
            >
              <motion.p
                initial={still ? false : { opacity: 0, y: 72, scale: 1.04 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: "spring", duration: 0.7, bounce: 0.18 }}
                className="max-w-[85%] origin-bottom-right self-end rounded-[18px] bg-zinc-100 px-3.5 py-1.5 dark:bg-zinc-800"
              >
                {sent.text}
              </motion.p>
              <p>
                {sent.reply.split(" ").map((word, i) => (
                  <motion.span
                    key={`${word}-${i}`}
                    initial={
                      still ? false : { opacity: 0, filter: "blur(3px)" }
                    }
                    animate={{ opacity: 1, filter: "blur(0px)" }}
                    transition={{ delay: 0.45 + i * 0.035, duration: 0.35 }}
                  >
                    {word}{" "}
                  </motion.span>
                ))}
              </p>
            </motion.div>
          ) : (
            <motion.h2
              key="greeting"
              initial={{ opacity: 0, y: still ? 0 : 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{
                opacity: 0,
                y: still ? 0 : -14,
                transition: { duration: still ? 0 : 0.2 },
              }}
              transition={{ duration: 0.5 }}
              className="self-end pb-3 text-center text-[32px] leading-9 font-medium tracking-[-0.04em] text-balance"
            >
              What is on your mind, Ada?
            </motion.h2>
          )}
        </AnimatePresence>
      </div>

      <div className="relative mx-auto mt-4 max-w-[600px]">
        <div
          aria-hidden="true"
          className={cn(
            "absolute inset-x-5 top-6 -bottom-5 -z-10 rounded-[40px] bg-[linear-gradient(90deg,#ffb27a,#ff8fb8_35%,#a990ff_68%,#79bcff)] opacity-0 blur-2xl transition-[opacity,scale] duration-1000 motion-safe:scale-x-75",
            calm && "opacity-50 motion-safe:scale-x-100 dark:opacity-40"
          )}
        />
        <form
          onSubmit={(event) => {
            event.preventDefault()
            if (!draft.trim()) return
            const known = rows.flat().find(({ text }) => text === draft)
            setSent({ text: draft, reply: known?.reply ?? fallback })
            setDraft("")
          }}
          className="relative rounded-[24px] bg-white p-3 shadow-[0_0_0_1px_#00000014,0_1px_2px_#0000000f,0_12px_28px_-12px_#0000002e] transition-shadow duration-300 focus-within:shadow-[0_0_0_1px_#00000029,0_1px_2px_#0000000f,0_12px_28px_-12px_#0000002e] dark:bg-[#1c1c1f] dark:shadow-[0_0_0_1px_#ffffff1c,inset_0_1px_0_#ffffff0f,0_16px_32px_-12px_#000] dark:focus-within:shadow-[0_0_0_1px_#ffffff3d,inset_0_1px_0_#ffffff0f,0_16px_32px_-12px_#000]"
        >
          <input
            ref={field}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            aria-label="Message"
            placeholder={flight ? "" : hint}
            className="placeholder:text-muted-foreground mx-2 h-11 w-[calc(100%-16px)] bg-transparent text-[16px] tracking-[-0.01em] caret-[#a990ff] outline-none"
          />
          <div className="mt-1 flex items-center justify-between">
            <button
              type="button"
              aria-label={sent ? "New chat" : "Add a file"}
              onClick={() => {
                setSent(null)
                setDraft("")
              }}
              className="text-muted-foreground hover:text-foreground grid size-9 place-items-center rounded-full transition-colors hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-[#a990ff] dark:hover:bg-white/10"
            >
              {sent ? (
                <SquarePen size={18} strokeWidth={1.75} />
              ) : (
                <Plus size={20} strokeWidth={1.75} />
              )}
            </button>
            <button
              type="submit"
              aria-label="Send"
              disabled={!draft.trim()}
              className="bg-foreground text-background grid size-9 place-items-center rounded-full transition-[background-color,color,scale] duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a990ff] active:scale-95 disabled:bg-zinc-200 disabled:text-zinc-400 motion-safe:disabled:scale-90 dark:disabled:bg-zinc-800 dark:disabled:text-zinc-600"
            >
              <ArrowUp size={18} strokeWidth={2.25} />
            </button>
          </div>
        </form>
      </div>

      <div className="mt-6 -mb-6 flex flex-col mask-x-from-80% mask-x-to-100% pb-6">
        {rows.map((row, i) => (
          <div
            key={row[0].text}
            className={cn(
              "transition-[opacity,translate,filter] duration-700 ease-[cubic-bezier(.2,.7,.2,1)]",
              calm &&
                "opacity-45 focus-within:opacity-100 focus-within:blur-none hover:opacity-100 hover:blur-none motion-safe:translate-y-(--drop) motion-safe:blur-[1px]"
            )}
            style={
              {
                "--drop": `${6 + i * 5}px`,
                transitionDelay: `${i * 50}ms`,
              } as CSSProperties
            }
          >
            <Marquee
              pauseOnHover
              repeat={2}
              reverse={i === 1}
              style={{ "--duration": `${[38, 44, 50][i]}s` } as CSSProperties}
              className="overflow-clip px-0 py-1 [--gap:8px] motion-reduce:[scrollbar-width:none] motion-reduce:overflow-x-auto"
            >
              {row.map(({ icon: Icon, tone, text }) => (
                <button
                  key={text}
                  type="button"
                  onFocus={bringIntoView}
                  onClick={(event) => pick(event, text)}
                  className="flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-full bg-zinc-100 pr-4 pl-3 text-[14px] tracking-[-0.01em] whitespace-nowrap text-zinc-700 transition-[background-color,color] hover:bg-zinc-200 hover:text-zinc-950 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#a990ff] dark:bg-zinc-900 dark:text-zinc-300 dark:shadow-[inset_0_0_0_1px_#ffffff12] dark:hover:bg-zinc-800 dark:hover:text-white"
                >
                  <Icon
                    size={15}
                    strokeWidth={2}
                    aria-hidden="true"
                    className={tone}
                  />
                  <span data-label>{text}</span>
                </button>
              ))}
            </Marquee>
          </div>
        ))}
      </div>

      {flight && (
        <motion.span
          key={flight.text}
          aria-hidden="true"
          initial={{ x: flight.from[0], y: flight.from[1], scale: 0.875 }}
          animate={{ x: flight.to[0], y: flight.to[1], scale: 1 }}
          transition={{
            duration: 0.62,
            ease: [0.3, 0, 0.1, 1],
            y: { duration: 0.62, ease: [0.45, -0.25, 0.15, 1] },
          }}
          onAnimationComplete={land}
          style={{ maxWidth: flight.width }}
          className="pointer-events-none absolute top-0 left-0 z-20 origin-top-left overflow-hidden text-[16px] leading-6 tracking-[-0.01em] whitespace-nowrap"
        >
          {flight.text}
        </motion.span>
      )}
    </div>
  )
}
