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
