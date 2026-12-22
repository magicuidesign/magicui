const PREVIEW_CDN_BASE = "https://cdn.magicui.design"

export const COMPONENT_PREVIEW_SLUGS = [
  "android",
  "animated-beam",
  "animated-circular-progress-bar",
  "animated-gradient-text",
  "animated-grid-pattern",
  "animated-list",
  "animated-shiny-text",
  "animated-theme-toggler",
  "aurora-text",
  "avatar-circles",
  "backlight",
  "bento-grid",
  "blur-fade",
  "border-beam",
  "code-comparison",
  "comic-text",
  "confetti",
  "cool-mode",
  "dia-text-reveal",
  "dither",
  "dock",
  "dot-pattern",
  "dotted-map",
  "file-tree",
  "flickering-grid",
  "floating-3d-particles",
  "glare-hover",
  "globe",
  "glyph-matrix",
  "grid-pattern",
  "hero-video-dialog",
  "hexagon-pattern",
  "highlighter",
  "hyper-text",
  "icon-cloud",
  "interactive-grid-pattern",
  "interactive-hover-button",
  "iphone",
  "kinetic-text",
  "lens",
  "light-rays",
  "line-shadow-text",
  "magic-card",
  "marquee",
  "meteors",
  "morphing-text",
  "neon-gradient-card",
  "noise-texture",
  "number-ticker",
  "orbiting-circles",
  "particles",
  "pixel-image",
  "pointer",
  "progressive-blur",
  "pulsating-button",
  "rainbow-button",
  "retro-grid",
  "ripple",
  "ripple-button",
  "ripple-button-shader",
  "safari",
  "scroll-based-velocity",
  "scroll-progress",
  "shimmer-button",
  "shine-border",
  "shiny-button",
  "smooth-cursor",
  "sparkles-text",
  "spinning-text",
  "striped-pattern",
  "terminal",
  "text-3d-flip",
  "text-animate",
  "text-reveal",
  "tweet-card",
  "typing-animation",
  "video-text",
  "warp-background",
  "word-rotate",
] as const

export type ComponentPreviewSlug = (typeof COMPONENT_PREVIEW_SLUGS)[number]

/**
 * Intentionally static design components whose gallery cards only need crisp
 * light/dark WebP posters without mounting `<video>` elements.
 */
export const STATIC_COMPONENT_PREVIEWS = new Set<ComponentPreviewSlug>([
  "avatar-circles",
  "dotted-map",
  "grid-pattern",
  "hexagon-pattern",
  "noise-texture",
  "striped-pattern",
  "tweet-card",
])

const COMPONENT_PREVIEW_SET = new Set<string>(COMPONENT_PREVIEW_SLUGS)

export function hasComponentPreview(slug: string): boolean {
  return COMPONENT_PREVIEW_SET.has(slug)
}

export function isStaticComponentPreview(slug: string): boolean {
  return STATIC_COMPONENT_PREVIEWS.has(slug as ComponentPreviewSlug)
}

const PREVIEW_VERSIONS = new Map<string, number>([
  ["android", 3],
  ["animated-beam", 4],
  ["backlight", 4],
  ["blur-fade", 3],
  ["border-beam", 4],
  ["dither", 4],
  ["hero-video-dialog", 4],
  ["iphone", 3],
  ["rainbow-button", 3],
  ["ripple-button", 3],
  ["scroll-progress", 5],
  ["shimmer-button", 3],
  ["shine-border", 5],
])

export function getComponentPreviewPrefix(slug: string) {
  return `components/v${PREVIEW_VERSIONS.get(slug) ?? 2}`
}

export function getComponentPreviewUrls(slug: string) {
  const base = `${PREVIEW_CDN_BASE}/${getComponentPreviewPrefix(slug)}/${slug}`
  return {
    light: {
      mp4: `${base}/light.mp4`,
      webm: `${base}/light.webm`,
      webp: `${base}/light.webp`,
    },
    dark: {
      mp4: `${base}/dark.mp4`,
      webm: `${base}/dark.webm`,
      webp: `${base}/dark.webp`,
    },
  } as const
}
