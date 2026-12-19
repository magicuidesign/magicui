import type { Tweet } from "react-tweet/api"

import testimonialsTweetsData from "@/config/testimonials-tweets.json" with { type: "json" }
import { ExpandableMasonarySection } from "@/components/sections/expandable-masonary-section"
import { TestimonialTweetLink } from "@/components/sections/testimonial-tweet-link"
import { MagicTweet } from "@/registry/magicui/tweet-card"

// Static snapshot refreshed via `pnpm --filter=www exec tsx ./scripts/refresh-testimonials.mts`.
const testimonialsTweets = testimonialsTweetsData as unknown as Tweet[]

export function Testimonials() {
  return (
    <section id="testimonials" className="container mx-auto py-10 md:py-14">
      <h2 className="text-foreground mb-10 text-center text-3xl leading-[1.2] font-semibold tracking-tighter text-balance md:text-4xl lg:text-5xl">
        What People Are Saying on Twitter
      </h2>
      <ExpandableMasonarySection>
        {testimonialsTweets.map((tweet) => (
          <TestimonialTweetLink
            key={tweet.id_str}
            tweetUrl={`https://x.com/i/status/${tweet.id_str}`}
          >
            <MagicTweet
              tweet={tweet}
              className="border-border bg-card break-inside-avoid overflow-hidden rounded-xl border transition-[border-color,background-color,box-shadow] duration-200 ease-in-out hover:shadow-md"
            />
          </TestimonialTweetLink>
        ))}
      </ExpandableMasonarySection>
    </section>
  )
}
