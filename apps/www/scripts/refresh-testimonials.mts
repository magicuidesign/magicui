import { writeFile } from "node:fs/promises"
import { createRequire } from "node:module"
import path from "node:path"
import process from "node:process"
import { fileURLToPath, pathToFileURL } from "node:url"
import type { EnrichedTweet } from "react-tweet"
import type {
  HashtagEntity,
  Indices,
  MediaDetails,
  MediaEntity,
  SymbolEntity,
  Tweet,
  TweetPhoto,
  TweetUser,
  TweetVideo,
  UrlEntity,
  UserMentionEntity,
} from "react-tweet/api"

const require = createRequire(import.meta.url)

// Load react-tweet's pure utils module directly so Node ESM does not evaluate
// react-tweet's barrel CSS module imports.
async function loadEnrichTweet(): Promise<(tweet: Tweet) => EnrichedTweet> {
  const apiEntryPath = require.resolve("react-tweet/api")
  const utilsModulePath = path.resolve(
    path.dirname(apiEntryPath),
    "..",
    "utils.js"
  )
  const utilsModule = (await import(pathToFileURL(utilsModulePath).href)) as {
    enrichTweet: (tweet: Tweet) => EnrichedTweet
  }
  return utilsModule.enrichTweet
}

const TESTIMONIAL_TWEET_URLS = [
  "https://x.com/steventey/status/1722659583464968612",
  "https://x.com/rauchg/status/1867249854613008822",
  "https://x.com/mckaywrigley/status/1831098800351719924",
  "https://x.com/chronark_/status/1754781648262967323",
  "https://x.com/aidenybai/status/1793403298843869672",
  "https://x.com/phuctm97/status/1793443202592288914",
  "https://x.com/RayFernando1337/status/1821208623638573211",
  "https://x.com/SullyOmarr/status/1668506160620769280",
  "https://x.com/vahaah/status/1878800566144708650",
  "https://x.com/DmytroKrasun/status/1793642777873633543",
  "https://x.com/MarcKlingen/status/1793422145399455746",
  "https://x.com/jordanphughes/status/1794287517430415390",
  "https://x.com/jordienr/status/1681389309037772820",
  "https://x.com/mckaywrigley/status/1831185841051590857",
  "https://x.com/karmpat72748262/status/1889758543840002457",
  "https://x.com/WhopIO/status/1722690049374830639",
  "https://x.com/hailsxr/status/1853552782076477578",
  "https://x.com/taishik_/status/1668510585926066176",
  "https://x.com/sup_nim/status/1668525144409624578",
  "https://x.com/saporito_eth/status/1801445101786304799",
  "https://x.com/JakeDuth/status/1668442365625790465",
  "https://x.com/0xRaduan/status/1668557577985179648",
  "https://x.com/yazinsai/status/1668617800934641672",
  "https://x.com/wes_walke/status/1668612106696941570",
  "https://x.com/beneverman/status/1681477151042797568",
  "https://x.com/DevAlien/status/1668618017528479745",
  "https://x.com/fredmaiaarantes/status/1684676668445622272",
  "https://x.com/DesignSumu/status/1668559314272022528",
  "https://x.com/commandodev/status/1668640878225764354",
  "https://x.com/SandBoxSo/status/1668570645741948930",
  "https://x.com/sxndrao/status/1668634137547399168",
  "https://x.com/sameerposwal03/status/1862084069833797788",
  "https://x.com/eersnington/status/1854657826011967597",
  "https://x.com/fardeen14693425/status/1857782464673923476",
  "https://x.com/Md_Sadiq_Md/status/1858221399959359566",
  "https://x.com/AwesomAmri/status/1668432554842619906",
  "https://x.com/avansteenweghen/status/1783271768138146086",
  "https://x.com/lizhagearty/status/1835827024981541193",
  "https://x.com/namyakhann/status/1793412434121949344",
] as const

// Tweets embedded in docs MDX that are not landing-page testimonials.
const DOCS_TWEET_URLS = [
  "https://x.com/dillionverma/status/1668408059125702661",
  "https://x.com/kanishkkhurana/status/1684613797984800768",
] as const

const SNAPSHOTS = [
  { fileName: "testimonials-tweets.json", tweetUrls: TESTIMONIAL_TWEET_URLS },
  { fileName: "docs-tweets.json", tweetUrls: DOCS_TWEET_URLS },
] as const

const FXTWITTER_API_BASE = "https://api.fxtwitter.com/status"
const CONCURRENCY = 5
const MAX_RETRIES = 3
const EXISTING_HTML_ENTITY_PREFIX = /^(?:amp|lt|gt|quot|apos|#\d+|#x[\da-f]+);/i

const scriptPath = fileURLToPath(import.meta.url)
const appRoot = path.resolve(path.dirname(scriptPath), "..")

interface FxFacet {
  type: string
  indices: [number, number]
  original?: string
  replacement?: string
  display?: string
  id?: string
}

interface FxRawText {
  text: string
  display_text_range?: [number, number]
  facets?: FxFacet[]
}

interface FxAuthor {
  id: string
  name: string
  screen_name: string
  avatar_url: string
  verification?: {
    verified: boolean
    type: string | null
  } | null
}

interface FxPhoto {
  type: "photo"
  id: string
  url: string
  width: number
  height: number
  altText?: string
}

interface FxVideoVariant {
  url: string
  bitrate?: number
  content_type: string
}

interface FxVideo {
  type: "video" | "gif"
  id: string
  url: string
  thumbnail_url: string
  duration?: number
  width: number
  height: number
  format?: string
  variants?: FxVideoVariant[]
}

interface FxTweet {
  id: string
  url: string
  text: string
  raw_text?: FxRawText
  author: FxAuthor
  replies?: number
  likes?: number
  views?: number | null
  created_at: string
  created_timestamp: number
  possibly_sensitive?: boolean
  lang?: string | null
  replying_to?: string | null
  replying_to_status?: string | null
  media?: {
    photos?: FxPhoto[]
    videos?: FxVideo[]
  }
}

interface FxResponse {
  code: number
  message: string
  tweet?: FxTweet
}

function isMainModule() {
  return process.argv[1] ? path.resolve(process.argv[1]) === scriptPath : false
}

function extractTweetId(tweetUrl: string) {
  const id = tweetUrl.split("/").at(-1)
  if (!id || !/^\d+$/.test(id)) {
    throw new Error(`Invalid tweet URL: ${tweetUrl}`)
  }
  return id
}

function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a))
  let y = Math.abs(Math.round(b))
  while (y !== 0) {
    const remainder = x % y
    x = y
    y = remainder
  }
  return x || 1
}

function toAspectRatio(width: number, height: number): [number, number] {
  if (width <= 0 || height <= 0) {
    return [16, 9]
  }
  const divisor = gcd(width, height)
  return [Math.round(width / divisor), Math.round(height / divisor)]
}

/**
 * Escapes raw `<`, `>`, and unescaped `&` characters so `TweetBody`'s
 * `dangerouslySetInnerHTML` matches Twitter's syndication API escaping,
 * while returning a code-point index map compatible with `Array.from(text)`.
 */
function escapeHtmlWithCodePointMap(rawText: string) {
  const codePoints = Array.from(rawText)
  const indexMap: number[] = new Array<number>(codePoints.length + 1)
  const output: string[] = []
  let outputLength = 0

  for (let i = 0; i < codePoints.length; i += 1) {
    indexMap[i] = outputLength
    const char = codePoints[i]
    let replacement = char

    if (char === "<") {
      replacement = "&lt;"
    } else if (char === ">") {
      replacement = "&gt;"
    } else if (char === "&") {
      const rest = codePoints.slice(i + 1, i + 12).join("")
      if (!EXISTING_HTML_ENTITY_PREFIX.test(rest)) {
        replacement = "&amp;"
      }
    }

    output.push(replacement)
    outputLength += Array.from(replacement).length
  }

  indexMap[codePoints.length] = outputLength

  return {
    text: output.join(""),
    codePointLength: codePoints.length,
    remapIndices: (indices: [number, number]): Indices => {
      const start = Math.max(0, Math.min(codePoints.length, indices[0]))
      const end = Math.max(start, Math.min(codePoints.length, indices[1]))
      return [indexMap[start], indexMap[end]]
    },
  }
}

function mapUser(author: FxAuthor): TweetUser {
  const verificationType = author.verification?.type
  const isVerified = Boolean(author.verification?.verified)

  const user: TweetUser = {
    id_str: author.id,
    name: author.name,
    screen_name: author.screen_name,
    profile_image_url_https: author.avatar_url,
    profile_image_shape:
      verificationType === "organization" ? "Square" : "Circle",
    verified: false,
    is_blue_verified: isVerified,
  }

  if (verificationType === "organization") {
    user.verified_type = "Business"
  } else if (verificationType === "government") {
    user.verified_type = "Government"
  }

  return user
}

function selectVideoVariants(video: FxVideo) {
  const rawVariants = video.variants ?? []
  const mp4Variants = rawVariants
    .filter((variant) => variant.content_type === "video/mp4")
    .sort((a, b) => (b.bitrate ?? 0) - (a.bitrate ?? 0))

  // Match react-tweet's getMp4Video heuristic: prefer the second-highest bitrate
  // MP4 when multiple exist so MagicTweet's variants[0] loads quickly and reliably.
  const preferredIndex = mp4Variants.length > 1 ? 1 : 0
  const orderedMp4s =
    mp4Variants.length > 1
      ? [
          mp4Variants[preferredIndex],
          ...mp4Variants.filter((_, index) => index !== preferredIndex),
        ]
      : mp4Variants

  const hlsVariants = rawVariants.filter(
    (variant) => variant.content_type === "application/x-mpegURL"
  )

  const mapped = [...orderedMp4s, ...hlsVariants].map((variant) => ({
    type: variant.content_type,
    src: variant.url,
  }))

  if (mapped.length > 0) {
    return mapped
  }

  return [
    {
      type: video.format ?? "video/mp4",
      src: video.url,
    },
  ]
}

function buildSizeEntry(width: number, height: number) {
  return {
    w: width,
    h: height,
    resize: "fit",
  }
}

function mapFxTweetToReactTweet(fxTweet: FxTweet): Tweet {
  const rawText = fxTweet.raw_text?.text ?? fxTweet.text
  const escaped = escapeHtmlWithCodePointMap(rawText)
  const facets = fxTweet.raw_text?.facets ?? []

  const hashtags: HashtagEntity[] = []
  const urls: UrlEntity[] = []
  const userMentions: UserMentionEntity[] = []
  const symbols: SymbolEntity[] = []
  const mediaEntities: MediaEntity[] = []

  for (const facet of facets) {
    const indices = escaped.remapIndices(facet.indices)
    switch (facet.type) {
      case "mention": {
        const screenName = (facet.original ?? "").replace(/^@/, "")
        if (screenName) {
          userMentions.push({
            id_str: facet.id ?? "",
            indices,
            name: screenName,
            screen_name: screenName,
          })
        }
        break
      }
      case "hashtag": {
        const tag = (facet.original ?? "").replace(/^#/, "")
        if (tag) {
          hashtags.push({
            indices,
            text: tag,
          })
        }
        break
      }
      case "cashtag":
      case "symbol": {
        const symbol = (facet.original ?? "").replace(/^\$/, "")
        if (symbol) {
          symbols.push({
            indices,
            text: symbol,
          })
        }
        break
      }
      case "url": {
        const original = facet.original ?? ""
        const expanded = facet.replacement ?? original
        const display = facet.display ?? expanded
        urls.push({
          indices,
          url: original,
          expanded_url: expanded,
          display_url: display,
        })
        break
      }
      case "media": {
        const original = facet.original ?? ""
        const expanded = facet.replacement ?? fxTweet.url
        const display = facet.display ?? expanded
        mediaEntities.push({
          indices,
          url: original,
          expanded_url: expanded,
          display_url: display,
        })
        break
      }
      default:
        break
    }
  }

  const rawRange: [number, number] = fxTweet.raw_text?.display_text_range ?? [
    0,
    escaped.codePointLength,
  ]
  const displayTextRange = escaped.remapIndices(rawRange)

  if (
    mediaEntities.length > 0 &&
    mediaEntities[0].indices[0] < displayTextRange[1]
  ) {
    displayTextRange[1] = mediaEntities[0].indices[0]
  }

  const createdAt = Number.isFinite(fxTweet.created_timestamp)
    ? new Date(fxTweet.created_timestamp * 1000).toISOString()
    : new Date(fxTweet.created_at).toISOString()

  const tweet: Tweet = {
    __typename: "Tweet",
    lang: fxTweet.lang ?? "en",
    created_at: createdAt,
    display_text_range: displayTextRange,
    entities: {
      hashtags,
      urls,
      user_mentions: userMentions,
      symbols,
      ...(mediaEntities.length > 0 ? { media: mediaEntities } : {}),
    },
    id_str: fxTweet.id,
    text: escaped.text,
    user: mapUser(fxTweet.author),
    edit_control: {
      edit_tweet_ids: [fxTweet.id],
      editable_until_msecs: "0",
      is_edit_eligible: false,
      edits_remaining: "0",
    },
    isEdited: false,
    isStaleEdit: false,
    favorite_count: fxTweet.likes ?? 0,
    conversation_count: fxTweet.replies ?? 0,
    news_action_type: "conversation",
  }

  if (fxTweet.replying_to) {
    tweet.in_reply_to_screen_name = fxTweet.replying_to
  }
  if (fxTweet.replying_to_status) {
    tweet.in_reply_to_status_id_str = fxTweet.replying_to_status
  }
  if (typeof fxTweet.possibly_sensitive === "boolean") {
    tweet.possibly_sensitive = fxTweet.possibly_sensitive
  }

  const primaryMediaEntity = mediaEntities[0]
  const mediaDetails: MediaDetails[] = []

  if (fxTweet.media?.photos && fxTweet.media.photos.length > 0) {
    const photos: TweetPhoto[] = fxTweet.media.photos.map((photo) => {
      const expandedUrl = primaryMediaEntity?.expanded_url ?? fxTweet.url
      mediaDetails.push({
        type: "photo",
        display_url: primaryMediaEntity?.display_url ?? "",
        expanded_url: expandedUrl,
        ext_media_availability: { status: "Available" },
        ext_media_color: { palette: [] },
        indices: primaryMediaEntity?.indices ?? [
          displayTextRange[1],
          displayTextRange[1],
        ],
        media_url_https: photo.url,
        original_info: {
          height: photo.height,
          width: photo.width,
          focus_rects: [],
        },
        sizes: {
          large: buildSizeEntry(photo.width, photo.height),
          medium: buildSizeEntry(photo.width, photo.height),
          small: buildSizeEntry(photo.width, photo.height),
          thumb: buildSizeEntry(150, 150),
        },
        url: primaryMediaEntity?.url ?? expandedUrl,
        ...(photo.altText ? { ext_alt_text: photo.altText } : {}),
      })

      return {
        backgroundColor: { red: 204, green: 214, blue: 221 },
        cropCandidates: [{ x: 0, y: 0, w: photo.width, h: photo.height }],
        expandedUrl,
        url: photo.url,
        width: photo.width,
        height: photo.height,
      }
    })

    tweet.photos = photos
  }

  if (fxTweet.media?.videos && fxTweet.media.videos.length > 0) {
    const fxVideo = fxTweet.media.videos[0]
    const variants = selectVideoVariants(fxVideo)
    const aspectRatio = toAspectRatio(fxVideo.width, fxVideo.height)

    const tweetVideo: TweetVideo = {
      aspectRatio,
      contentType: "media_entity",
      durationMs: Math.round((fxVideo.duration ?? 0) * 1000),
      mediaAvailability: { status: "available" },
      poster: fxVideo.thumbnail_url,
      variants,
      videoId: {
        type: "tweet",
        id: fxTweet.id,
      },
      viewCount: fxTweet.views ?? 0,
    }

    tweet.video = tweetVideo

    const rawVideoVariants = (fxVideo.variants ?? [])
      .filter(
        (
          variant
        ): variant is FxVideoVariant & {
          content_type: "video/mp4" | "application/x-mpegURL"
        } =>
          variant.content_type === "video/mp4" ||
          variant.content_type === "application/x-mpegURL"
      )
      .map((variant) => ({
        ...(typeof variant.bitrate === "number"
          ? { bitrate: variant.bitrate }
          : {}),
        content_type: variant.content_type,
        url: variant.url,
      }))

    mediaDetails.push({
      type: fxVideo.type === "gif" ? "animated_gif" : "video",
      display_url: primaryMediaEntity?.display_url ?? "",
      expanded_url: primaryMediaEntity?.expanded_url ?? fxTweet.url,
      ext_media_availability: { status: "Available" },
      ext_media_color: { palette: [] },
      indices: primaryMediaEntity?.indices ?? [
        displayTextRange[1],
        displayTextRange[1],
      ],
      media_url_https: fxVideo.thumbnail_url,
      original_info: {
        height: fxVideo.height,
        width: fxVideo.width,
        focus_rects: [],
      },
      sizes: {
        large: buildSizeEntry(fxVideo.width, fxVideo.height),
        medium: buildSizeEntry(fxVideo.width, fxVideo.height),
        small: buildSizeEntry(fxVideo.width, fxVideo.height),
        thumb: buildSizeEntry(150, 150),
      },
      url: primaryMediaEntity?.url ?? fxTweet.url,
      video_info: {
        aspect_ratio: aspectRatio,
        variants:
          rawVideoVariants.length > 0
            ? rawVideoVariants
            : [{ content_type: "video/mp4", url: fxVideo.url }],
      },
    })
  }

  if (mediaDetails.length > 0) {
    tweet.mediaDetails = mediaDetails
  }

  return tweet
}

function validateMappedTweet(
  tweet: Tweet,
  enrichTweet: (tweet: Tweet) => EnrichedTweet
) {
  const enriched = enrichTweet(structuredClone(tweet))

  if (!enriched.user.name.trim()) {
    throw new Error(`Tweet ${tweet.id_str}: missing user.name`)
  }
  if (!enriched.user.screen_name.trim()) {
    throw new Error(`Tweet ${tweet.id_str}: missing user.screen_name`)
  }
  if (!enriched.user.profile_image_url_https.startsWith("https://")) {
    throw new Error(
      `Tweet ${tweet.id_str}: invalid profile_image_url_https (${enriched.user.profile_image_url_https})`
    )
  }

  const renderedText = enriched.entities
    .map((entity) => entity.text)
    .join("")
    .trim()
  if (!renderedText) {
    throw new Error(
      `Tweet ${tweet.id_str}: enriched entities produced empty text`
    )
  }

  for (const entity of enriched.entities) {
    if (entity.type === "mention") {
      const expected = `@${entity.screen_name.toLowerCase()}`
      if (entity.text.toLowerCase() !== expected) {
        throw new Error(
          `Tweet ${tweet.id_str}: mention mismatch (got "${entity.text}", expected "${expected}")`
        )
      }
    } else if (entity.type === "hashtag") {
      if (!entity.text.startsWith("#")) {
        throw new Error(
          `Tweet ${tweet.id_str}: hashtag mismatch (got "${entity.text}")`
        )
      }
    } else if (entity.type === "symbol") {
      if (!entity.text.startsWith("$")) {
        throw new Error(
          `Tweet ${tweet.id_str}: symbol mismatch (got "${entity.text}")`
        )
      }
    } else if (entity.type === "url") {
      if (!entity.href || !entity.text) {
        throw new Error(`Tweet ${tweet.id_str}: malformed url entity`)
      }
    } else if (entity.type === "text") {
      if (entity.text.includes("https://t.co/")) {
        throw new Error(
          `Tweet ${tweet.id_str}: unexpanded t.co URL remained in text ("${entity.text}")`
        )
      }
    }
  }

  if (tweet.video) {
    const primaryVariant = tweet.video.variants.at(0)
    if (!primaryVariant || primaryVariant.type !== "video/mp4") {
      throw new Error(
        `Tweet ${tweet.id_str}: primary video variant must be video/mp4`
      )
    }
    if (!primaryVariant.src.startsWith("https://")) {
      throw new Error(`Tweet ${tweet.id_str}: invalid video variant URL`)
    }
  }

  if (tweet.photos) {
    for (const photo of tweet.photos) {
      if (
        !photo.url.startsWith("https://") ||
        photo.width <= 0 ||
        photo.height <= 0
      ) {
        throw new Error(`Tweet ${tweet.id_str}: invalid photo metadata`)
      }
    }
  }
}

async function fetchFxTweet(id: string): Promise<FxTweet> {
  let lastError: unknown

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt += 1) {
    try {
      const response = await fetch(`${FXTWITTER_API_BASE}/${id}`, {
        headers: {
          Accept: "application/json",
          "User-Agent": "magicui-testimonials-refresh/1.0",
        },
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status} ${response.statusText}`)
      }

      const payload = (await response.json()) as FxResponse
      if (payload.code !== 200 || !payload.tweet) {
        throw new Error(
          `Unexpected fxtwitter payload for ${id}: code=${payload.code} message=${payload.message}`
        )
      }

      return payload.tweet
    } catch (error) {
      lastError = error
      if (attempt < MAX_RETRIES) {
        await new Promise((resolve) => setTimeout(resolve, attempt * 500))
      }
    }
  }

  throw new Error(
    `Failed to fetch tweet ${id} after ${MAX_RETRIES} attempts: ${
      lastError instanceof Error ? lastError.message : String(lastError)
    }`
  )
}

async function mapWithConcurrency<T, R>(
  items: readonly T[],
  limit: number,
  mapper: (item: T, index: number) => Promise<R>
): Promise<R[]> {
  const results = new Array<R>(items.length)
  let cursor = 0

  async function worker() {
    while (cursor < items.length) {
      const index = cursor
      cursor += 1
      results[index] = await mapper(items[index], index)
    }
  }

  const workers = Array.from({ length: Math.min(limit, items.length) }, () =>
    worker()
  )
  await Promise.all(workers)
  return results
}

async function refreshSnapshot(
  { fileName, tweetUrls }: (typeof SNAPSHOTS)[number],
  enrichTweet: (tweet: Tweet) => EnrichedTweet
) {
  const outputPath = path.join(appRoot, "config", fileName)
  const tweetIds = tweetUrls.map(extractTweetId)

  const tweets = await mapWithConcurrency(tweetIds, CONCURRENCY, async (id) => {
    const fxTweet = await fetchFxTweet(id)
    const mapped = mapFxTweetToReactTweet(fxTweet)
    validateMappedTweet(mapped, enrichTweet)
    return mapped
  })

  await writeFile(outputPath, `${JSON.stringify(tweets, null, 2)}\n`, "utf8")

  const photoCount = tweets.filter((tweet) =>
    Boolean(tweet.photos?.length)
  ).length
  const videoCount = tweets.filter((tweet) => Boolean(tweet.video)).length

  console.log(
    `Refreshed and validated ${tweets.length}/${tweetIds.length} tweets (${photoCount} with photos, ${videoCount} with video) -> ${path.relative(appRoot, outputPath)}`
  )
}

async function main() {
  const enrichTweet = await loadEnrichTweet()
  for (const snapshot of SNAPSHOTS) {
    await refreshSnapshot(snapshot, enrichTweet)
  }
}

if (isMainModule()) {
  await main()
}
