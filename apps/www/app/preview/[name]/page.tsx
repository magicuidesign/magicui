import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { PreviewStage } from "@/components/preview-stage"
import { Index } from "@/registry/__index__"

import { PreviewContent } from "./preview-overrides"
import { BLUR_FADE_PHOTOS, PREVIEW_STAGE_CONFIG } from "./preview-stage-config"

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
}

const SCROLLABLE_DEMOS = new Set([
  "scroll-progress-demo",
  "text-reveal-demo",
  "scroll-based-velocity-demo",
])

const EXTRA_SCROLL_HEIGHT_DEMOS = new Set(["scroll-based-velocity-demo"])

interface PreviewPageProps {
  params: Promise<{
    name: string
  }>
  searchParams: Promise<{
    theme?: string
    scroll?: string
    armed?: string
    raw?: string
  }>
}

export default async function PreviewPage({
  params,
  searchParams,
}: PreviewPageProps) {
  const { name } = await params
  const resolvedSearchParams = await searchParams
  const item = Index[name]
  const Component = item?.component

  // Only allow registered examples to prevent raw components with required props from crashing.
  if (!Component || item?.type !== "registry:example") {
    notFound()
  }

  const theme = resolvedSearchParams.theme === "dark" ? "dark" : "light"
  const armed = resolvedSearchParams.armed === "1"
  const useRaw = resolvedSearchParams.raw === "1"
  const stageConfig = useRaw ? undefined : PREVIEW_STAGE_CONFIG[name]

  const scrollable =
    resolvedSearchParams.scroll === "1" ||
    (stageConfig?.scrollable ?? SCROLLABLE_DEMOS.has(name))
  const extraScrollHeight =
    stageConfig?.extraScrollHeight ?? EXTRA_SCROLL_HEIGHT_DEMOS.has(name)

  // Apply preview theme to the document root without writing localStorage so visitor theme stays isolated.
  const themeInitScript = `try{var r=document.documentElement;r.classList.remove("light","dark");r.classList.add(${JSON.stringify(theme)});r.style.colorScheme=${JSON.stringify(theme)};}catch(e){}`

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      {!useRaw &&
        name === "blur-fade-demo" &&
        BLUR_FADE_PHOTOS.map(({ src }) => (
          <link key={src} rel="preload" as="image" href={src} />
        ))}
      <PreviewStage
        theme={theme}
        scrollable={scrollable}
        extraScrollHeight={extraScrollHeight}
        armed={armed}
        fixedScale={stageConfig?.fixedScale}
        stageClassName={stageConfig?.stageClassName}
      >
        <PreviewContent
          name={name}
          theme={theme}
          useRaw={useRaw}
          fallback={<Component />}
        />
      </PreviewStage>
    </>
  )
}
