"use client"

import { useTweet, type TweetProps } from "react-tweet"

import {
  MagicTweet,
  TweetNotFound,
  TweetSkeleton,
  type TweetLogo,
} from "@/registry/magicui/tweet-card"

/**
 * @param props.id - Tweet ID. Provide this or `apiUrl`.
 * @param props.apiUrl - Endpoint to fetch the tweet. Required when `id` is omitted.
 * @param props.fetchOptions - Request options for loading the tweet.
 * @param props.fallback - Content to show while the tweet loads.
 * @param props.components - Custom components for rendering the tweet.
 * @param props.onError - Called if the tweet cannot be loaded.
 */
export const ClientTweetCard = ({
  id,
  apiUrl,
  fallback = <TweetSkeleton />,
  components,
  fetchOptions,
  onError,
  ...props
}: TweetProps & {
  /** Additional CSS classes for the container. */
  className?: string
  /**
   * The logo shown in the top right corner.
   * @default "twitter"
   */
  logo?: TweetLogo
}) => {
  const { data, error, isLoading } = useTweet(id, apiUrl, fetchOptions)

  if (isLoading) return fallback
  if (error || !data) {
    const NotFound = components?.TweetNotFound ?? TweetNotFound
    return <NotFound error={onError ? onError(error) : error} />
  }

  return <MagicTweet tweet={data} {...props} />
}
