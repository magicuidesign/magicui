export interface PreviewStageConfig {
  fixedScale?: number
  stageClassName?: string
  scrollable?: boolean
  extraScrollHeight?: boolean
}

export const PREVIEW_STAGE_CONFIG: Record<string, PreviewStageConfig> = {
  "icon-cloud-demo": { fixedScale: 1.6, stageClassName: "[&_button]:hidden" },
  "animated-theme-toggler-demo": { fixedScale: 1 },
  "comic-text-demo": { fixedScale: 1.7 },
  "animated-shiny-text-demo": { fixedScale: 1.65 },
  "avatar-circles-demo": { fixedScale: 2.3 },
  "border-beam-demo": { fixedScale: 1.15 },
  "dock-demo": { fixedScale: 1.35 },
  "file-tree-demo": { fixedScale: 1.35 },
  "interactive-hover-button-demo": { fixedScale: 2.4 },
  "magic-card-demo": { fixedScale: 1.12 },
  "noise-texture-demo": { fixedScale: 1.2 },
  "noise-texture-demo-2": { fixedScale: 1.2 },
  "pulsating-button-demo": { fixedScale: 1.85 },
  "rainbow-button-demo": { fixedScale: 2.4 },
  "ripple-button-demo": { fixedScale: 1 },
  "scroll-progress-demo": { scrollable: true, extraScrollHeight: false },
  "shimmer-button-demo": { fixedScale: 2 },
  "shine-border-demo": { fixedScale: 1.15 },
  "shiny-button-demo": { fixedScale: 2.25 },
}

export const BLUR_FADE_PHOTOS = [
  {
    src: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=640&q=85&fit=crop",
    alt: "Boathouse on a mountain lake",
  },
  {
    src: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=640&q=85&fit=crop",
    alt: "Pine trees overlooking a mountain valley",
  },
  {
    src: "https://images.unsplash.com/photo-1472396961693-142e6e269027?w=640&q=85&fit=crop",
    alt: "Deer in a meadow below granite cliffs",
  },
  {
    src: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=640&q=85&fit=crop",
    alt: "Sunrise above a misty ridge",
  },
  {
    src: "https://images.unsplash.com/photo-1473448912268-2022ce9509d8?w=640&q=85&fit=crop",
    alt: "Evergreens reflected in a river",
  },
  {
    src: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=640&q=85&fit=crop",
    alt: "Rowboats on a turquoise lake",
  },
]
