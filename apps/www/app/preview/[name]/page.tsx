import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { PreviewStage } from "@/components/preview-stage"
import { Index } from "@/registry/__index__"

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

const EXTRA_SCROLL_HEIGHT_DEMOS = new Set([
  "scroll-progress-demo",
  "scroll-based-velocity-demo",
])

interface PreviewPageProps {
  params: Promise<{
    name: string
  }>
  searchParams: Promise<{
    theme?: string
    scroll?: string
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

  if (!Component) {
    notFound()
  }

  const theme = resolvedSearchParams.theme === "dark" ? "dark" : "light"
  const scrollable =
    resolvedSearchParams.scroll === "1" || SCROLLABLE_DEMOS.has(name)
  const extraScrollHeight = EXTRA_SCROLL_HEIGHT_DEMOS.has(name)

  const themeInitScript = `try{var r=document.documentElement;r.classList.remove("light","dark");r.classList.add(${JSON.stringify(theme)});r.style.colorScheme=${JSON.stringify(theme)};localStorage.setItem("theme",${JSON.stringify(theme)});}catch(e){}`

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      <PreviewStage
        theme={theme}
        scrollable={scrollable}
        extraScrollHeight={extraScrollHeight}
      >
        <Component />
      </PreviewStage>
    </>
  )
}
