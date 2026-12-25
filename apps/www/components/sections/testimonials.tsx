import Link from "next/link"
import { ArrowTopRightIcon, ChevronRightIcon } from "@radix-ui/react-icons"
import type { Tweet as TweetData } from "react-tweet/api"

import testimonialsTweetsData from "@/config/testimonials-tweets.json" with { type: "json" }
import { cn } from "@/lib/utils"
import { TestimonialsMore } from "@/components/sections/testimonials-more"
import { AvatarCircles } from "@/registry/magicui/avatar-circles"
import { BorderBeam } from "@/registry/magicui/border-beam"
import { DotPattern } from "@/registry/magicui/dot-pattern"
import { NumberTicker } from "@/registry/magicui/number-ticker"
import { Pointer } from "@/registry/magicui/pointer"
import { MagicTweet } from "@/registry/magicui/tweet-card"

// The first nine are always shown, in layout order: three left, the
// featured one, one below it, four right. The rest sit behind "Show more",
// which only exists from md up.
const primaryTweetIds = [
  "1754781648262967323",
  "1793642777873633543",
  "1722659583464968612",
  "1831098800351719924",
  "1867249854613008822",
  "1853552782076477578",
  "1783271768138146086",
  "1831185841051590857",
  "1793403298843869672",
]

// Static snapshot refreshed via `pnpm --filter=www exec tsx ./scripts/refresh-testimonials.mts`.
const snapshotTweets = testimonialsTweetsData as unknown as TweetData[]
const snapshotById = new Map(
  snapshotTweets.map((tweet) => [tweet.id_str, tweet])
)
const primaryTweets = primaryTweetIds
  .map((id) => snapshotById.get(id))
  .filter((tweet): tweet is TweetData => tweet !== undefined)
const primaryTweetIdSet = new Set(primaryTweets.map((tweet) => tweet.id_str))
const moreTweets = snapshotTweets.filter(
  (tweet) => !primaryTweetIdSet.has(tweet.id_str)
)

function Tweet({ tweet, className }: { tweet: TweetData; className?: string }) {
  return (
    <div className={cn("group/tweet relative flex grow flex-col", className)}>
      <MagicTweet
        tweet={tweet}
        logo="x"
        className="border-border bg-card group-hover/tweet:border-foreground/30 max-w-none grow rounded-xl border transition-colors [&_a]:relative [&_a]:z-20 [&_video]:max-h-64 [&_video]:w-full [&_video]:object-cover"
      />
      <a
        data-card-link
        href={`https://x.com/i/status/${tweet.id_str}`}
        target="_blank"
        rel="noopener noreferrer"
        className="absolute inset-0 z-10 cursor-none rounded-xl"
      >
        <span className="sr-only">View post on X</span>
      </a>
      <Pointer>
        <div className="bg-foreground text-background hidden -translate-x-1/2 translate-y-3 items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium whitespace-nowrap shadow-lg [@media(hover:hover)]:group-has-[[data-card-link]:hover]/tweet:flex">
          View post
          <ArrowTopRightIcon className="size-3.5" />
        </div>
      </Pointer>
    </div>
  )
}

const xMentions = 1300

function Stats() {
  const avatars = primaryTweets.slice(0, 5).map((tweet) => ({
    imageUrl: tweet.user.profile_image_url_https,
    profileUrl: `https://x.com/${tweet.user.screen_name}`,
    alt: tweet.user.name,
  }))
  return (
    <div className="bg-card relative flex grow flex-col justify-between gap-6 overflow-hidden rounded-xl border p-6">
      <DotPattern
        width={16}
        height={16}
        cr={1}
        className="text-foreground/15 [mask-image:radial-gradient(260px_circle_at_top_right,white,transparent)]"
      />
      <div className="relative">
        <div className="text-foreground text-6xl font-semibold tracking-tighter">
          <NumberTicker value={xMentions} />+
        </div>
        <p className="text-muted-foreground mt-2 text-sm">
          posts about Magic UI on X.
        </p>
      </div>
      <AvatarCircles className="relative" avatarUrls={avatars} />
    </div>
  )
}

export function Testimonials() {
  const [featured, below] = primaryTweets.slice(3, 5)
  return (
    <section id="testimonials" className="py-10 md:py-14">
      <div className="container mb-8 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="text-foreground text-3xl leading-[1.2] font-semibold tracking-tighter md:text-4xl">
            Loved by the community
          </h2>
          <p className="text-muted-foreground mt-1 text-base tracking-tight">
            What people are saying on X.
          </p>
        </div>
        <Link
          href="https://x.com/magicuidesign"
          target="_blank"
          rel="noopener noreferrer"
          className="text-foreground/80 hover:text-foreground group inline-flex items-center gap-1 text-sm font-medium"
        >
          Follow on X
          <ChevronRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
      <div className="container">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          <div className="flex flex-col gap-4">
            <Stats />
            {primaryTweets.slice(0, 3).map((tweet, index) => (
              <Tweet
                key={tweet.id_str}
                tweet={tweet}
                className={index > 0 ? "max-md:hidden" : undefined}
              />
            ))}
          </div>
          <div className="flex flex-col gap-4">
            {featured && (
              <div className="relative flex grow flex-col overflow-hidden rounded-xl">
                <Tweet tweet={featured} />
                <BorderBeam size={180} duration={8} />
              </div>
            )}
            {below && <Tweet tweet={below} />}
          </div>
          <div className="flex flex-col gap-4 max-md:hidden md:col-span-2 md:grid md:grid-cols-2 lg:col-span-1 lg:flex">
            {primaryTweets.slice(5, 9).map((tweet) => (
              <Tweet key={tweet.id_str} tweet={tweet} />
            ))}
          </div>
        </div>
        <TestimonialsMore>
          <div className="columns-2 gap-4 lg:columns-3">
            {moreTweets.map((tweet) => (
              <Tweet
                key={tweet.id_str}
                tweet={tweet}
                className="mb-4 break-inside-avoid"
              />
            ))}
          </div>
        </TestimonialsMore>
      </div>
    </section>
  )
}
