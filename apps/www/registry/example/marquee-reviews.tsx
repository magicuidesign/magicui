"use client"

import { useEffect, useRef, useState, type CSSProperties } from "react"
import { animate, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"
import { Marquee } from "@/registry/magicui/marquee"

type Topic = "speed" | "help" | "price" | "setup"

interface Review {
  topic: Topic
  /** The answer is between the asterisks. */
  text: string
  name: string
  role: string
  tone: string
}

const questions: { topic: Topic; label: string }[] = [
  { topic: "speed", label: "Is it fast?" },
  { topic: "help", label: "Will someone help?" },
  { topic: "price", label: "Is it worth it?" },
  { topic: "setup", label: "Is it hard to start?" },
]

const columns: Review[][] = [
  [
    {
      topic: "speed",
      text: "Payday used to eat my Thursday. *Now it takes four minutes,* and I check it twice.",
      name: "Maren Oduya",
      role: "Bakery owner",
      tone: "#e0703a",
    },
    {
      topic: "price",
      text: "We left a tool that *cost three times more* and did half of this.",
      name: "Ines Kovač",
      role: "Finance lead",
      tone: "#3d7bd9",
    },
    {
      topic: "help",
      text: "I wrote at 11 pm about a tax letter. *A real person answered in six minutes.*",
      name: "Jonas Weld",
      role: "Café owner",
      tone: "#2f9a78",
    },
    {
      topic: "setup",
      text: "I expected a project. *It was one spreadsheet and ten minutes.*",
      name: "Dara Quinn",
      role: "Gym owner",
      tone: "#a05bd0",
    },
  ],
  [
    {
      topic: "help",
      text: "*They called the tax office for me.* I did not even ask.",
      name: "Amara Diallo",
      role: "Clinic director",
      tone: "#cf4a74",
    },
    {
      topic: "setup",
      text: "*We moved 60 people in one afternoon,* and nobody was paid late.",
      name: "Tom Achterberg",
      role: "Head of people",
      tone: "#4c8f2f",
    },
    {
      topic: "speed",
      text: "I ran payroll *from a train platform* before the doors closed.",
      name: "Theo Lindqvist",
      role: "Studio manager",
      tone: "#5a63d8",
    },
    {
      topic: "price",
      text: "*One price for each person.* No surprise line for year-end forms.",
      name: "Rosa Benítez",
      role: "Florist",
      tone: "#d18a1c",
    },
  ],
  [
    {
      topic: "price",
      text: "*The bill has not moved in two years.* I would like to frame it.",
      name: "Hugh Calder",
      role: "Brewery founder",
      tone: "#0f8f9c",
    },
    {
      topic: "speed",
      text: "*Forty people paid before my coffee was cold.* That is the review.",
      name: "Priya Raman",
      role: "Operations lead",
      tone: "#c2573f",
    },
    {
      topic: "setup",
      text: "*They imported five years of payslips* while I was at lunch.",
      name: "Mei Tanaka",
      role: "Office manager",
      tone: "#7a6be0",
    },
    {
      topic: "help",
      text: "It is the same person every time. *She remembers our odd holiday rules.*",
      name: "Luca Ferri",
      role: "Restaurant owner",
      tone: "#3b8a5a",
    },
  ],
]

const wrap = (value: number) => ((value % 1) + 1) % 1

/** Spins a column until the review about `topic` is in the middle. */
function land(
  column: HTMLElement,
  topic: Topic | null,
  index: number,
  still: boolean
) {
  const tracks = [...column.children]
  const runs = tracks.flatMap((track) => track.getAnimations())
  const card = column.querySelector(`[data-topic=${topic}]`)
  const { duration, direction } = runs[0]?.effect?.getComputedTiming() ?? {}
  const length = Number(duration)
  const now = Number(runs[0]?.currentTime)
  // A column that is hidden on a small screen has no animations.
  if (!runs.length || !column.clientHeight) return
  const setRate = (rate: number) => {
    for (const run of runs) run.playbackRate = rate
  }
  if (!card) {
    if (still) return
    return animate(0, 1, { duration: 1.4, onUpdate: setRate })
  }

  setRate(0)
  const track = tracks[0].getBoundingClientRect()
  const box = card.getBoundingClientRect()
  const loop = tracks[1].getBoundingClientRect().top - track.top
  const middle = box.top - track.top + box.height / 2 - column.clientHeight / 2
  const share = wrap(middle / loop)
  const goal = direction === "reverse" ? 1 - share : share
  let ahead = wrap(goal - now / length)
  if (ahead < 0.45) ahead += 1
  const seek = (time: number) => {
    for (const run of runs) run.currentTime = time
  }
  if (still) return seek(now + ahead * length)
  return animate(now, now + ahead * length, {
    duration: 1.15 + index * 0.28,
    ease: [0.18, 0.86, 0.22, 1],
    onUpdate: seek,
  })
}

function Card({ review, topic }: { review: Review; topic: Topic | null }) {
  const [before, answer, after] = review.text.split("*")
  const picked = topic === review.topic
  return (
    <figure
      data-topic={review.topic}
      className={cn(
        "rounded-2xl bg-white p-4 shadow-[0_0_0_1px_#00000012,0_1px_2px_#0000000a] transition-[opacity,scale,box-shadow] duration-700 dark:bg-[#17171a] dark:shadow-[0_0_0_1px_#ffffff14]",
        topic && !picked && "opacity-30 motion-safe:scale-[.97]",
        picked &&
          "shadow-[0_0_0_1px_#00000014,0_14px_32px_-14px_#00000040] dark:shadow-[0_0_0_1px_#ffffff2b,0_14px_32px_-10px_#000]"
      )}
    >
      <blockquote className="text-[15px] leading-[22px] tracking-[-0.01em] text-pretty">
        {before}
        <mark
          className={cn(
            "bg-transparent bg-[linear-gradient(#ffd84d,#ffd84d)] bg-[length:0%_100%] bg-no-repeat text-inherit",
            picked &&
              "bg-[length:100%_100%] text-black transition-[background-size,color] delay-[950ms] duration-700 ease-[cubic-bezier(.3,.1,.2,1)] motion-reduce:transition-none"
          )}
        >
          {answer}
        </mark>
        {after}
      </blockquote>
      <figcaption className="mt-3.5 flex items-center gap-2.5 text-[13px] leading-4">
        <span
          aria-hidden="true"
          style={{ background: review.tone }}
          className="grid size-8 shrink-0 place-items-center rounded-full text-[12px] font-medium text-white"
        >
          {review.name
            .split(" ")
            .map((part) => part[0])
            .join("")}
        </span>
        <span>
          <span className="block font-medium">{review.name}</span>
          <span className="text-muted-foreground block">{review.role}</span>
        </span>
      </figcaption>
    </figure>
  )
}

export default function MarqueeReviews() {
  const wall = useRef<HTMLDivElement>(null)
  const touched = useRef(false)
  const still = useReducedMotion() ?? false
  const [topic, setTopic] = useState<Topic | null>(null)

  useEffect(() => {
    if (!touched.current || !wall.current) return
    const spins = [...wall.current.children].map((column, i) =>
      land(column as HTMLElement, topic, i, still)
    )
    return () => {
      for (const spin of spins) spin?.stop()
    }
  }, [topic, still])

  return (
    <div className="@container w-full max-w-[860px]">
      <h2 className="text-center text-[34px] leading-[1.05] font-semibold tracking-[-0.045em] text-balance @xl:text-[44px]">
        Ask our customers.
      </h2>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        {questions.map((item) => (
          <button
            key={item.topic}
            type="button"
            aria-pressed={item.topic === topic}
            onClick={() => {
              touched.current = true
              setTopic(item.topic === topic ? null : item.topic)
            }}
            className="aria-pressed:bg-foreground aria-pressed:text-background h-10 rounded-full bg-black/5 px-3 text-[13px] font-medium tracking-[-0.01em] whitespace-nowrap transition-[background-color,color,scale] duration-300 not-aria-pressed:hover:bg-black/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e0a800] motion-safe:active:scale-[.97] @md:px-4 @md:text-[14px] dark:not-aria-pressed:bg-white/10 dark:not-aria-pressed:hover:bg-white/15"
          >
            {item.label}
          </button>
        ))}
      </div>
      <p aria-live="polite" className="sr-only">
        {columns
          .flat()
          .filter((review) => review.topic === topic)
          .map((review) => `${review.name}: ${review.text.replaceAll("*", "")}`)
          .join(" ")}
      </p>
      <div
        ref={wall}
        className="mt-5 grid h-[340px] grid-cols-1 gap-3 mask-y-from-72% mask-y-to-100% @md:grid-cols-2 @xl:grid-cols-3"
      >
        {columns.map((column, i) => (
          <Marquee
            key={column[0].name}
            vertical
            pauseOnHover
            repeat={3}
            reverse={i === 1}
            style={{ "--duration": `${[34, 40, 37][i]}s` } as CSSProperties}
            className={cn(
              "motion-reduce:*:animate-marquee-vertical! h-[340px] px-1 py-0 [--gap:12px] motion-reduce:*:[animation-play-state:paused]!",
              ["", "hidden @md:flex", "hidden @xl:flex"][i]
            )}
          >
            {column.map((review) => (
              <Card key={review.name} review={review} topic={topic} />
            ))}
          </Marquee>
        ))}
      </div>
    </div>
  )
}
