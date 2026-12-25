import { type Registry } from "shadcn/schema"

export const examples: Registry["items"] = [
  {
    name: "magic-card-demo",
    type: "registry:example",
    title: "Magic Card Demo",
    description:
      "Example showing a spotlight effect that follows your mouse cursor and highlights borders on hover.",
    registryDependencies: [
      "@magicui/magic-card",
      "button",
      "card",
      "input",
      "label",
    ],
    dependencies: ["next-themes"],
    files: [
      {
        path: "example/magic-card-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "magic-card-demo-2",
    type: "registry:example",
    title: "Magic Card Demo 2",
    description: "Example showing a magic card with an orb effect.",
    registryDependencies: [
      "@magicui/magic-card",
      "@magicui/avatar-circles",
      "button",
      "card",
    ],
    dependencies: ["next-themes"],
    files: [
      {
        path: "example/magic-card-demo2.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "android-demo",
    type: "registry:example",
    title: "Android Lock Screen",
    description: "A lock screen with React content over a wallpaper.",
    dependencies: ["lucide-react"],
    registryDependencies: ["@magicui/android"],
    files: [
      {
        path: "example/android-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "android-demo-2",
    type: "registry:example",
    title: "Android Image",
    description: "A photo cropped to the Android screen.",
    registryDependencies: ["@magicui/android"],
    files: [
      {
        path: "example/android-demo-2.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "android-demo-3",
    type: "registry:example",
    title: "Android Video",
    description: "A muted video inside the Android frame.",
    registryDependencies: ["@magicui/android"],
    files: [
      {
        path: "example/android-demo-3.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "warp-background-demo",
    type: "registry:example",
    title: "Warp Background Demo",
    description:
      "Example showing a card with a time warping background effect.",
    registryDependencies: ["@magicui/warp-background", "card"],
    files: [
      {
        path: "example/warp-background-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "line-shadow-text-demo",
    type: "registry:example",
    title: "Line Shadow Text Demo",
    description: "Example showing a text component with a moving line shadow.",
    registryDependencies: ["@magicui/line-shadow-text"],
    dependencies: ["next-themes"],
    files: [
      {
        path: "example/line-shadow-text-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "aurora-text-demo",
    type: "registry:example",
    title: "Aurora Text Demo",
    description: "Example showing a beautiful aurora text effect.",
    registryDependencies: ["@magicui/aurora-text"],
    files: [
      {
        path: "example/aurora-text-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "morphing-text-demo",
    type: "registry:example",
    title: "Morphing Text Demo",
    description: "Example showing a dynamic text morphing component.",
    registryDependencies: ["@magicui/morphing-text"],
    files: [
      {
        path: "example/morphing-text-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "scroll-progress-demo",
    type: "registry:example",
    title: "Scroll Progress Demo",
    description: "Example showing animated scroll progress for your pages.",
    registryDependencies: ["@magicui/scroll-progress"],
    files: [
      {
        path: "example/scroll-progress-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "lens-demo",
    type: "registry:example",
    title: "Lens Demo",
    description: "Example showing a lens effect component",
    registryDependencies: ["button", "card", "@magicui/lens"],
    files: [
      {
        path: "example/lens-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "lens-demo-2",
    type: "registry:example",
    title: "Lens Demo 2",
    description: "Second example showing a lens effect component",
    registryDependencies: ["button", "card", "@magicui/lens"],
    files: [
      {
        path: "example/lens-demo-2.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "lens-demo-3",
    type: "registry:example",
    title: "Lens Demo 3",
    description: "Third example showing a lens effect component",
    registryDependencies: ["button", "card", "@magicui/lens"],
    files: [
      {
        path: "example/lens-demo-3.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "pointer-demo-1",
    type: "registry:example",
    title: "Pointer Demo 1",
    description: "Example showing a pointer effect component",
    registryDependencies: ["@magicui/pointer"],
    files: [
      {
        path: "example/pointer-demo-1.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "smooth-cursor-demo",
    description: "Basic smooth cursor example",
    type: "registry:example",
    registryDependencies: ["@magicui/smooth-cursor"],
    files: [
      {
        path: "example/smooth-cursor-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "progressive-blur-demo",
    type: "registry:example",
    title: "Progressive Blur Demo",
    description:
      "Example showing progressive blur effect for scrollable content.",
    registryDependencies: ["@magicui/progressive-blur", "scroll-area"],
    files: [
      {
        path: "example/progressive-blur-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "neon-gradient-card-demo",
    type: "registry:example",
    title: "Neon Gradient Card Demo",
    description: "Example showing a beautiful neon card effect.",
    registryDependencies: ["@magicui/neon-gradient-card"],
    files: [
      {
        path: "example/neon-gradient-card-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "noise-texture-demo",
    type: "registry:example",
    title: "Noise Texture Demo",
    description:
      "Example showing the SVG noise texture in a framed panel with a radial mask.",
    registryDependencies: ["@magicui/noise-texture"],
    files: [
      {
        path: "example/noise-texture-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "noise-texture-demo-2",
    type: "registry:example",
    title: "Noise Texture Demo (newsletter card)",
    description:
      "Example showing a newsletter signup card with email input over a noise texture.",
    registryDependencies: [
      "@magicui/noise-texture",
      "button",
      "card",
      "input",
      "label",
    ],
    files: [
      {
        path: "example/noise-texture-demo-2.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "noise-texture-demo-3",
    type: "registry:example",
    title: "Noise Texture Demo (button)",
    description:
      "Example showing NoiseTexture behind a button label inside a relative button.",
    registryDependencies: ["@magicui/noise-texture", "button"],
    files: [
      {
        path: "example/noise-texture-demo-3.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "noise-texture-demo-4",
    type: "registry:example",
    title: "Noise Texture Demo (input)",
    description:
      "Example showing a labeled input field with NoiseTexture filling the input container.",
    registryDependencies: ["@magicui/noise-texture", "input", "label"],
    files: [
      {
        path: "example/noise-texture-demo-4.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "meteors-demo",
    type: "registry:example",
    title: "Meteors Demo",
    description: "Example showing a meteor shower effect.",
    registryDependencies: ["@magicui/meteors"],
    files: [
      {
        path: "example/meteors-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "grid-pattern-demo",
    type: "registry:example",
    title: "Grid Pattern Demo",
    description: "Example showing a background grid pattern made with SVGs.",
    registryDependencies: ["@magicui/grid-pattern"],
    files: [
      {
        path: "example/grid-pattern-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "striped-pattern-demo",
    type: "registry:example",
    title: "Striped Pattern Demo",
    description: "Example showing a background striped pattern made with SVGs.",
    registryDependencies: ["@magicui/striped-pattern"],
    files: [
      {
        path: "example/striped-pattern-demo.tsx",
        type: "registry:example",
        target: "components/striped-pattern-demo.tsx",
      },
    ],
  },
  {
    name: "striped-pattern-dashed",
    type: "registry:example",
    title: "Striped Pattern (Dashed)",
    description:
      "Example showing a background striped pattern with a dashed stroke.",
    registryDependencies: ["@magicui/striped-pattern"],
    files: [
      {
        path: "example/striped-pattern-dashed.tsx",
        type: "registry:example",
        target: "components/striped-pattern-dashed.tsx",
      },
    ],
  },
  {
    name: "striped-pattern-right",
    type: "registry:example",
    title: "Striped Pattern (Right)",
    description:
      "Example showing a background striped pattern slanting to the right using SVG.",
    registryDependencies: ["@magicui/striped-pattern"],
    files: [
      {
        path: "example/striped-pattern-right.tsx",
        type: "registry:example",
        target: "components/striped-pattern-right.tsx",
      },
    ],
  },
  {
    name: "grid-pattern-linear-gradient",
    type: "registry:example",
    title: "Grid Pattern Linear Gradient",
    description: "Example showing a grid pattern with linear gradient effects.",
    registryDependencies: ["@magicui/grid-pattern"],
    files: [
      {
        path: "example/grid-pattern-linear-gradient.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "grid-pattern-dashed",
    type: "registry:example",
    title: "Grid Pattern Dashed",
    description: "Example showing a dashed grid pattern.",
    registryDependencies: ["@magicui/grid-pattern"],
    files: [
      {
        path: "example/grid-pattern-dashed.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "hexagon-pattern-demo",
    type: "registry:example",
    title: "Hexagon Pattern Demo",
    description: "Example showing a background hexagon pattern made with SVGs.",
    registryDependencies: ["@magicui/hexagon-pattern"],
    files: [
      {
        path: "example/hexagon-pattern-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "hexagon-pattern-linear-gradient",
    type: "registry:example",
    title: "Hexagon Pattern Linear Gradient",
    description:
      "Example showing a hexagon pattern with linear gradient effects.",
    registryDependencies: ["@magicui/hexagon-pattern"],
    files: [
      {
        path: "example/hexagon-pattern-linear-gradient.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "hexagon-pattern-dashed",
    type: "registry:example",
    title: "Hexagon Pattern Dashed",
    description: "Example showing a dashed hexagon pattern.",
    registryDependencies: ["@magicui/hexagon-pattern"],
    files: [
      {
        path: "example/hexagon-pattern-dashed.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "hexagon-pattern-spacing",
    type: "registry:example",
    title: "Hexagon Pattern Spacing",
    description:
      "Example showing a hexagon pattern with extra spacing between cells.",
    registryDependencies: ["@magicui/hexagon-pattern"],
    files: [
      {
        path: "example/hexagon-pattern-spacing.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "dot-pattern-demo",
    type: "registry:example",
    title: "Dot Pattern Demo",
    description: "Example showing a background dot pattern made with SVGs.",
    registryDependencies: ["@magicui/dot-pattern"],
    files: [
      {
        path: "example/dot-pattern-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "dot-pattern-linear-gradient",
    type: "registry:example",
    title: "Dot Pattern Linear Gradient",
    description: "Example showing a dot pattern with linear gradient effects.",
    registryDependencies: ["@magicui/dot-pattern"],
    files: [
      {
        path: "example/dot-pattern-linear-gradient.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "dot-pattern-with-glow-effect",
    type: "registry:example",
    title: "Dot Pattern with glow effect",
    description: "Example showing a dot pattern with glow effect",
    registryDependencies: ["@magicui/dot-pattern"],
    files: [
      {
        path: "example/dot-pattern-with-glow-effect.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "flickering-grid-demo",
    type: "registry:example",
    title: "Flickering Grid Demo",
    description: "Example showing a flickering grid background.",
    registryDependencies: ["@magicui/flickering-grid"],
    files: [
      {
        path: "example/flickering-grid-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "flickering-grid-rounded-demo",
    type: "registry:example",
    title: "Flickering Grid Rounded Demo",
    description:
      "Example showing a flickering grid background with rounded corners.",
    registryDependencies: ["@magicui/flickering-grid"],
    files: [
      {
        path: "example/flickering-grid-rounded-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "hero-video-dialog-demo",
    type: "registry:example",
    title: "Hero Video Dialog Demo",
    description: "Example showing a hero video dialog component.",
    registryDependencies: ["@magicui/hero-video-dialog"],
    files: [
      {
        path: "example/hero-video-dialog-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "hero-video-dialog-demo-top-in-bottom-out",
    type: "registry:example",
    title: "Hero Video Dialog Top In Bottom Out Demo",
    description:
      "Example showing a hero video dialog with top-in bottom-out animation.",
    registryDependencies: ["@magicui/hero-video-dialog"],
    files: [
      {
        path: "example/hero-video-dialog-demo-top-in-bottom-out.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "code-comparison-demo",
    type: "registry:example",
    title: "Code Comparison Demo",
    description:
      "Example showing a component which compares two code snippets.",
    registryDependencies: ["@magicui/code-comparison"],
    files: [
      {
        path: "example/code-comparison-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "marquee-demo",
    type: "registry:example",
    title: "Marquee Demo",
    description: "Example showing an infinite scrolling component.",
    registryDependencies: ["@magicui/marquee"],
    files: [
      {
        path: "example/marquee-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "marquee-demo-vertical",
    type: "registry:example",
    title: "Marquee Vertical Demo",
    description: "Example showing a vertical infinite scrolling component.",
    registryDependencies: ["@magicui/marquee"],
    files: [
      {
        path: "example/marquee-demo-vertical.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "marquee-logos",
    type: "registry:example",
    title: "Marquee Logos",
    description: "Example showing an infinite scrolling logo carousel.",
    registryDependencies: ["@magicui/marquee"],
    files: [
      {
        path: "example/marquee-logos.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "marquee-3d",
    type: "registry:example",
    title: "Marquee 3D",
    description: "Example showing a 3D infinite scrolling component.",
    registryDependencies: ["@magicui/marquee"],
    files: [
      {
        path: "example/marquee-3d.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "marquee-lens",
    type: "registry:example",
    title: "Lens Marquee",
    description:
      "A customer logo wall with a glass lens that magnifies and colors the logos under your pointer.",
    registryDependencies: ["@magicui/marquee"],
    dependencies: ["motion"],
    files: [
      {
        path: "example/marquee-lens.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "marquee-scanner",
    type: "registry:example",
    title: "Scanner Marquee",
    description:
      "Documents pass through a light beam and come out as JSON, fields or a table.",
    registryDependencies: ["@magicui/marquee"],
    dependencies: ["motion"],
    files: [
      {
        path: "example/marquee-scanner.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "marquee-prompts",
    type: "registry:example",
    title: "Prompts Marquee",
    description:
      "An AI chat start screen where a suggestion flies into the composer and the rows go quiet.",
    registryDependencies: ["@magicui/marquee"],
    dependencies: ["motion", "lucide-react"],
    files: [
      {
        path: "example/marquee-prompts.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "marquee-drum",
    type: "registry:example",
    title: "Drum Marquee",
    description:
      "A hero headline with a 3D word cylinder that you can flick, tap or step to change the audience.",
    registryDependencies: ["@magicui/marquee"],
    dependencies: ["motion", "lucide-react"],
    files: [
      {
        path: "example/marquee-drum.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "marquee-reviews",
    type: "registry:example",
    title: "Reviews Marquee",
    description:
      "A wall of customer reviews that spins to the ones that answer your question.",
    registryDependencies: ["@magicui/marquee"],
    dependencies: ["motion"],
    files: [
      {
        path: "example/marquee-reviews.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "marquee-integrations",
    type: "registry:example",
    title: "Integrations Marquee",
    description:
      "An arch of app icons that turns to the app you want to connect.",
    registryDependencies: ["@magicui/marquee"],
    dependencies: ["motion", "@tabler/icons-react"],
    files: [
      {
        path: "example/marquee-integrations.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "marquee-captions",
    type: "registry:example",
    title: "Captions Marquee",
    description:
      "Speech that passes a playhead and comes out as translated captions.",
    registryDependencies: ["@magicui/marquee"],
    dependencies: ["motion", "lucide-react"],
    files: [
      {
        path: "example/marquee-captions.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "globe-demo",
    type: "registry:example",
    title: "Globe Demo",
    description: "Example showing an autorotating, interactive WebGL globe.",
    registryDependencies: ["@magicui/globe"],
    files: [
      {
        path: "example/globe-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "globe-horizon",
    type: "registry:example",
    title: "Horizon Globe",
    description:
      "A landing page hero where pressing deploy breaks a sunrise and sweeps daylight across the planet.",
    registryDependencies: ["@magicui/globe"],
    dependencies: ["motion"],
    files: [
      {
        path: "example/globe-horizon.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "globe-payments",
    type: "registry:example",
    title: "Payments Globe",
    description:
      "A payments hero where money travels between two countries and lands in the local currency.",
    registryDependencies: ["@magicui/globe"],
    dependencies: ["motion"],
    files: [
      {
        path: "example/globe-payments.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "globe-destinations",
    type: "registry:example",
    title: "Destinations Globe",
    description:
      "A travel picker where the planet flies to a city and shows the light at your landing time.",
    registryDependencies: ["@magicui/globe"],
    dependencies: ["motion"],
    files: [
      {
        path: "example/globe-destinations.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "glyph-matrix-demo",
    type: "registry:example",
    title: "Glyph Matrix Demo",
    description: "Example showing an animated grid of subtly shifting glyphs.",
    registryDependencies: ["@magicui/glyph-matrix"],
    dependencies: ["next-themes"],
    files: [
      {
        path: "example/glyph-matrix-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "glare-hover-demo",
    type: "registry:example",
    title: "Glare Hover Demo",
    description: "Pricing card with diagonal hover glare (duration 600ms).",
    registryDependencies: ["@magicui/glare-hover", "badge", "button", "card"],
    files: [
      {
        path: "example/glare-hover-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "glare-hover-demo-cta",
    type: "registry:example",
    title: "Glare Hover Demo — CTA",
    description: "CTA card with hover glare (700ms).",
    registryDependencies: ["@magicui/glare-hover", "button", "card"],
    files: [
      {
        path: "example/glare-hover-demo-cta.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "glare-hover-demo-alert",
    type: "registry:example",
    title: "Glare Hover Demo — Alerts",
    description: "Three alerts with custom glare colors and opacity.",
    registryDependencies: ["@magicui/glare-hover", "alert"],
    dependencies: ["lucide-react"],
    files: [
      {
        path: "example/glare-hover-demo-alert.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "tweet-card-demo",
    type: "registry:example",
    title: "Tweet Card Demo",
    description: "Example showing a tweet card with author info.",
    registryDependencies: ["@magicui/client-tweet-card", "@magicui/tweet-card"],
    files: [
      {
        path: "example/tweet-card-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "tweet-card-images",
    type: "registry:example",
    title: "Tweet Card Images",
    description: "Example showing a tweet card with images.",
    registryDependencies: ["@magicui/client-tweet-card", "@magicui/tweet-card"],
    files: [
      {
        path: "example/tweet-card-images.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "tweet-card-meta-preview",
    type: "registry:example",
    title: "Tweet Card Meta Preview",
    description: "Example showing a tweet card with meta preview.",
    registryDependencies: ["@magicui/client-tweet-card", "@magicui/tweet-card"],
    files: [
      {
        path: "example/tweet-card-meta-preview.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "shimmer-button-demo",
    type: "registry:example",
    title: "Shimmer Button Demo",
    description: "Example showing a button with a shimmering light effect.",
    registryDependencies: ["@magicui/shimmer-button"],
    files: [
      {
        path: "example/shimmer-button-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "shimmer-button-glossy",
    type: "registry:example",
    title: "Glossy Shimmer Button",
    description:
      "A glossy violet button with a rotating highlight and a soft outer glow.",
    registryDependencies: ["@magicui/shimmer-button"],
    dependencies: ["lucide-react"],
    files: [
      {
        path: "example/shimmer-button-glossy.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "shimmer-button-aurora",
    type: "registry:example",
    title: "Aurora Shimmer Button",
    description:
      "Tap anywhere to reveal a new sky from that point. Keyboard activation starts the reveal in the center.",
    registryDependencies: ["@magicui/shimmer-button"],
    dependencies: ["lucide-react", "motion"],
    files: [
      { path: "example/shimmer-button-aurora.tsx", type: "registry:example" },
    ],
  },
  {
    name: "shimmer-button-titanium",
    type: "registry:example",
    title: "Titanium Shimmer Button",
    description:
      "Toggle the bookmark to switch between brushed silver and dark steel.",
    registryDependencies: ["@magicui/shimmer-button"],
    dependencies: ["lucide-react", "motion"],
    files: [
      { path: "example/shimmer-button-titanium.tsx", type: "registry:example" },
    ],
  },
  {
    name: "shimmer-button-afterburner",
    type: "registry:example",
    title: "Afterburner Shimmer Button",
    description:
      "Press Boost to send the label across the button. The chevrons light up in sequence.",
    registryDependencies: ["@magicui/shimmer-button"],
    dependencies: ["motion"],
    files: [
      {
        path: "example/shimmer-button-afterburner.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "shimmer-button-sonar",
    type: "registry:example",
    title: "Sonar Shimmer Button",
    description:
      "Toggle the connection to change the sweep speed and signal strength. The indicator simulates a connection locally.",
    registryDependencies: ["@magicui/shimmer-button"],
    dependencies: ["motion"],
    files: [
      { path: "example/shimmer-button-sonar.tsx", type: "registry:example" },
    ],
  },
  {
    name: "shimmer-button-bubblegum",
    type: "registry:example",
    title: "Bubblegum Shimmer Button",
    description:
      "Tap Like to send a burst of hearts above the button. Tap again to undo it.",
    registryDependencies: ["@magicui/shimmer-button"],
    dependencies: ["lucide-react", "motion"],
    files: [
      {
        path: "example/shimmer-button-bubblegum.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "shimmer-button-jackpot",
    type: "registry:example",
    title: "Jackpot Shimmer Button",
    description:
      "Spin the reels to see staggered stops and a burst of confetti. The results follow a fixed sequence.",
    registryDependencies: ["@magicui/shimmer-button"],
    dependencies: ["motion"],
    files: [
      { path: "example/shimmer-button-jackpot.tsx", type: "registry:example" },
    ],
  },
  {
    name: "bento-demo",
    type: "registry:example",
    title: "Bento Demo",
    description: "Example showing a bento grid layout for showcasing features.",
    registryDependencies: [
      "button",
      "calendar",
      "@magicui/marquee",
      "@magicui/bento-grid",
      "@magicui/animated-beam",
      "@magicui/animated-list",
      "@magicui/animated-beam-multiple-outputs",
      "@magicui/animated-list-demo",
    ],
    dependencies: ["@radix-ui/react-icons", "lucide-react"],
    files: [
      {
        path: "example/bento-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "bento-demo-vertical",
    type: "registry:example",
    title: "Bento Vertical Demo",
    description: "Example showing a vertical bento grid layout.",
    registryDependencies: ["@magicui/bento-grid"],
    dependencies: ["@radix-ui/react-icons"],
    files: [
      {
        path: "example/bento-demo-vertical.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "number-ticker-demo",
    type: "registry:example",
    title: "Number Ticker Demo",
    description: "Example showing animated counting numbers.",
    registryDependencies: ["@magicui/number-ticker"],
    files: [
      {
        path: "example/number-ticker-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "number-ticker-demo-2",
    type: "registry:example",
    title: "Number Ticker Demo 2",
    description: "Example showing animated counting numbers.",
    registryDependencies: ["@magicui/number-ticker"],
    files: [
      {
        path: "example/number-ticker-demo-2.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "number-ticker-decimal-demo",
    type: "registry:example",
    title: "Number Ticker Decimal Demo",
    description: "Example showing animated counting decimal numbers.",
    registryDependencies: ["@magicui/number-ticker"],
    files: [
      {
        path: "example/number-ticker-decimal-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "ripple-demo",
    type: "registry:example",
    title: "Ripple Demo",
    description: "Example showing an animated ripple effect.",
    registryDependencies: ["@magicui/ripple"],
    files: [
      {
        path: "example/ripple-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "retro-grid-demo",
    type: "registry:example",
    title: "Retro Grid Demo",
    description: "Example showing an animated scrolling retro grid effect.",
    registryDependencies: ["@magicui/retro-grid"],
    files: [
      {
        path: "example/retro-grid-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "animated-list-demo",
    type: "registry:example",
    title: "Animated List Demo",
    description: "Example showing a list with sequenced item animations.",
    registryDependencies: ["@magicui/animated-list"],
    files: [
      {
        path: "example/animated-list-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "animated-shiny-text-demo",
    type: "registry:example",
    title: "Animated Shiny Text Demo",
    description: "Example showing text with a shimmering light effect.",
    registryDependencies: ["@magicui/animated-shiny-text"],
    dependencies: ["@radix-ui/react-icons"],
    files: [
      {
        path: "example/animated-shiny-text-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "particles-demo",
    type: "registry:example",
    title: "Particles Demo",
    description: "Example showing interactive particle effects.",
    registryDependencies: ["@magicui/particles"],
    dependencies: ["next-themes"],
    files: [
      {
        path: "example/particles-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "animated-grid-pattern-demo",
    type: "registry:example",
    title: "Animated Grid Pattern Demo",
    description: "Example showing an animated grid pattern background.",
    registryDependencies: ["@magicui/animated-grid-pattern"],
    files: [
      {
        path: "example/animated-grid-pattern-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "interactive-grid-pattern-demo",
    type: "registry:example",
    title: "Interactive Grid Pattern Demo",
    description: "Example showing an interactive grid pattern background.",
    registryDependencies: ["@magicui/interactive-grid-pattern"],
    files: [
      {
        path: "example/interactive-grid-pattern-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "interactive-grid-pattern-demo-2",
    type: "registry:example",
    title: "Interactive Grid Pattern Demo 2",
    description:
      "Second example showing an interactive grid pattern background.",
    registryDependencies: ["@magicui/interactive-grid-pattern"],
    files: [
      {
        path: "example/interactive-grid-pattern-demo-2.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "border-beam-demo",
    type: "registry:example",
    title: "Border Beam Demo",
    description: "Example showing an animated border beam effect.",
    registryDependencies: [
      "@magicui/border-beam",
      "button",
      "card",
      "input",
      "label",
    ],
    files: [
      {
        path: "example/border-beam-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "border-beam-demo-2",
    type: "registry:example",
    title: "Border Beam Demo",
    description: "Example showing an animated border beam effect.",
    registryDependencies: ["button", "card", "@magicui/border-beam"],
    dependencies: ["lucide-react"],
    files: [
      {
        path: "example/border-beam-demo-2.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "border-beam-demo-3",
    type: "registry:example",
    title: "Border Beam Demo 3",
    description: "Example showing an animated border beam effect.",
    registryDependencies: [
      "button",
      "card",
      "input",
      "label",
      "@magicui/border-beam",
    ],
    files: [
      {
        path: "example/border-beam-demo-3.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "border-beam-demo-4",
    type: "registry:example",
    title: "Border Beam Demo 4",
    description: "Example showing an animated border beam effect.",
    registryDependencies: ["button", "@magicui/border-beam"],
    files: [
      {
        path: "example/border-beam-demo-4.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "animated-beam-demo",
    type: "registry:example",
    title: "Animated Beam Demo",
    description: "Combine three inputs and one output at a shared node.",
    registryDependencies: ["@magicui/animated-beam"],
    files: [
      {
        path: "example/animated-beam-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "animated-beam-unidirectional",
    type: "registry:example",
    title: "Unidirectional Animated Beam",
    description:
      "Connect two elements inside a relatively positioned container.",
    registryDependencies: ["@magicui/animated-beam"],
    files: [
      {
        path: "example/animated-beam-unidirectional.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "animated-beam-bidirectional",
    type: "registry:example",
    title: "Bidirectional Animated Beam",
    description: "Send light in opposite directions along two arcs.",
    registryDependencies: ["@magicui/animated-beam"],
    files: [
      {
        path: "example/animated-beam-bidirectional.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "animated-beam-multiple-inputs",
    type: "registry:example",
    title: "Animated Beam Multiple Inputs",
    description: "Share one destination across three beams.",
    registryDependencies: ["@magicui/animated-beam"],
    files: [
      {
        path: "example/animated-beam-multiple-inputs.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "animated-beam-multiple-outputs",
    type: "registry:example",
    title: "Animated Beam Multiple Outputs",
    description: "Share one source across three beams.",
    registryDependencies: ["@magicui/animated-beam"],
    files: [
      {
        path: "example/animated-beam-multiple-outputs.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "animated-beam-curvature",
    type: "registry:example",
    title: "Animated Beam Curvature",
    description: "Compare positive, zero and negative curvature.",
    registryDependencies: ["@magicui/animated-beam"],
    files: [
      {
        path: "example/animated-beam-curvature.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "animated-beam-speed",
    type: "registry:example",
    title: "Animated Beam Speed",
    description: "Compare three animation durations on parallel paths.",
    registryDependencies: ["@magicui/animated-beam"],
    files: [
      {
        path: "example/animated-beam-speed.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "animated-beam-relay",
    type: "registry:example",
    title: "Animated Beam Relay",
    description: "Stagger three beams to form a relay.",
    registryDependencies: ["@magicui/animated-beam"],
    files: [
      {
        path: "example/animated-beam-relay.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "animated-beam-pulse",
    type: "registry:example",
    title: "Animated Beam Pulse Burst",
    description: "Group three pulses into a repeating burst.",
    registryDependencies: ["@magicui/animated-beam"],
    files: [
      {
        path: "example/animated-beam-pulse.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "animated-beam-offsets",
    type: "registry:example",
    title: "Animated Beam Offset Lanes",
    description: "Cross parallel lanes using endpoint offsets.",
    registryDependencies: ["@magicui/animated-beam"],
    files: [
      {
        path: "example/animated-beam-offsets.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "animated-beam-glow",
    type: "registry:example",
    title: "Animated Beam Glow",
    description: "Layer a wide, blurred beam under a thin one.",
    registryDependencies: ["@magicui/animated-beam"],
    files: [
      {
        path: "example/animated-beam-glow.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "animated-beam-gradient",
    type: "registry:example",
    title: "Animated Beam Gradients",
    description: "Compare three gradient color pairs.",
    registryDependencies: ["@magicui/animated-beam"],
    files: [
      {
        path: "example/animated-beam-gradient.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "animated-beam-routing",
    type: "registry:example",
    title: "Animated Beam Routing",
    description: "Cycle through three destinations, one pass at a time.",
    registryDependencies: ["@magicui/animated-beam"],
    dependencies: ["motion"],
    files: [
      {
        path: "example/animated-beam-routing.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "animated-beam-responsive",
    type: "registry:example",
    title: "Responsive Animated Beam",
    description: "Keep a beam attached as its container changes width.",
    registryDependencies: ["@magicui/animated-beam"],
    dependencies: ["motion"],
    files: [
      {
        path: "example/animated-beam-responsive.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "text-reveal-demo",
    type: "registry:example",
    title: "Text Reveal Demo",
    description: "Example showing text that fades in on scroll.",
    registryDependencies: ["@magicui/text-reveal"],
    files: [
      {
        path: "example/text-reveal-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "dia-text-reveal-demo",
    type: "registry:example",
    title: "Dia Text Reveal Demo",
    description:
      "Example showing a sweeping color band reveal on headline text.",
    registryDependencies: ["@magicui/dia-text-reveal"],
    files: [
      {
        path: "example/dia-text-reveal-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "dia-text-reveal-demo-2",
    type: "registry:example",
    title: "Dia Text Reveal Demo 2",
    description:
      "Custom gradient colors and settled text color on a light background.",
    registryDependencies: ["@magicui/dia-text-reveal"],
    files: [
      {
        path: "example/dia-text-reveal-demo-2.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "dia-text-reveal-demo-3",
    type: "registry:example",
    title: "Dia Text Reveal Demo 3",
    description: "Rotating phrases with repeat and repeat delay.",
    registryDependencies: ["@magicui/dia-text-reveal"],
    files: [
      {
        path: "example/dia-text-reveal-demo-3.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "dia-text-reveal-demo-4",
    type: "registry:example",
    title: "Dia Text Reveal Demo 4",
    description: "Slower sweep with delay — custom duration and timing.",
    registryDependencies: ["@magicui/dia-text-reveal"],
    files: [
      {
        path: "example/dia-text-reveal-demo-4.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "animated-gradient-text-demo",
    type: "registry:example",
    title: "Animated Gradient Text Demo",
    description: "Example showing text with animated gradient backgrounds.",
    registryDependencies: ["@magicui/animated-gradient-text"],
    dependencies: ["lucide-react"],
    files: [
      {
        path: "example/animated-gradient-text-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "animated-gradient-text-demo-2",
    type: "registry:example",
    title: "Animated Gradient Text Demo 2",
    description:
      "Second example showing text with animated gradient backgrounds.",
    registryDependencies: ["@magicui/animated-gradient-text"],
    files: [
      {
        path: "example/animated-gradient-text-demo-2.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "orbiting-circles-demo",
    type: "registry:example",
    title: "Orbiting Circles Demo",
    description: "Example showing circles moving in orbital paths.",
    registryDependencies: ["@magicui/orbiting-circles"],
    dependencies: ["@radix-ui/react-icons"],
    files: [
      {
        path: "example/orbiting-circles-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "dock-demo",
    type: "registry:example",
    title: "Dock Demo",
    description: "Example showing a MacOS-style dock implementation.",
    dependencies: ["next-themes", "lucide-react"],
    registryDependencies: ["button", "@magicui/dock", "separator", "tooltip"],
    files: [
      {
        path: "example/dock-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "dock-demo-2",
    type: "registry:example",
    title: "Dock Demo 2",
    description: "Second example showing a MacOS-style dock implementation.",
    registryDependencies: ["@magicui/dock"],
    files: [
      {
        path: "example/dock-demo-2.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "dock-demo-3",
    type: "registry:example",
    title: "Dock Demo 3",
    description: "Third example showing a MacOS-style dock implementation.",
    registryDependencies: ["@magicui/dock"],
    files: [
      {
        path: "example/dock-demo-3.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "word-rotate-demo",
    type: "registry:example",
    title: "Word Rotate Demo",
    description: "Example showing vertical word rotation animation.",
    registryDependencies: ["@magicui/word-rotate"],
    files: [
      {
        path: "example/word-rotate-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "hyper-text-demo",
    type: "registry:example",
    title: "Hyper Text Demo",
    description: "Example showing text with scrambling letter animations.",
    registryDependencies: ["@magicui/hyper-text"],
    files: [
      {
        path: "example/hyper-text-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "avatar-circles-demo",
    type: "registry:example",
    title: "Avatar Circles Demo",
    description: "Example showing overlapping avatar circles.",
    registryDependencies: ["@magicui/avatar-circles"],
    files: [
      {
        path: "example/avatar-circles-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "typing-animation-demo",
    type: "registry:example",
    title: "Typing Animation Demo",
    description: "Example showing typed character animations.",
    registryDependencies: ["@magicui/typing-animation"],
    files: [
      {
        path: "example/typing-animation-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "typing-animation-demo-2",
    type: "registry:example",
    title: "Typing Animation Multiple Words",
    description: "Example showing multiple words with looping.",
    registryDependencies: ["@magicui/typing-animation"],
    files: [
      {
        path: "example/typing-animation-demo-2.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "typing-animation-demo-3",
    type: "registry:example",
    title: "Typing Animation Custom Speed",
    description: "Example showing custom typing and deleting speeds.",
    registryDependencies: ["@magicui/typing-animation"],
    files: [
      {
        path: "example/typing-animation-demo-3.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "typing-animation-demo-4",
    type: "registry:example",
    title: "Typing Animation Start on View",
    description: "Example showing animation that starts when in viewport.",
    registryDependencies: ["@magicui/typing-animation"],
    files: [
      {
        path: "example/typing-animation-demo-4.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "typing-animation-demo-5",
    type: "registry:example",
    title: "Typing Animation Without Cursor",
    description: "Example showing typing animation without cursor.",
    registryDependencies: ["@magicui/typing-animation"],
    files: [
      {
        path: "example/typing-animation-demo-5.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "typing-animation-demo-6",
    type: "registry:example",
    title: "Typing Animation Single Play",
    description: "Example showing single play without looping.",
    registryDependencies: ["@magicui/typing-animation"],
    files: [
      {
        path: "example/typing-animation-demo-6.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "typing-animation-demo-7",
    type: "registry:example",
    title: "Typing Animation Cursor Blinking",
    description: "Example showing cursor blinking control.",
    registryDependencies: ["@magicui/typing-animation"],
    files: [
      {
        path: "example/typing-animation-demo-7.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "typing-animation-demo-8",
    type: "registry:example",
    title: "Typing Animation Cursor Styles",
    description:
      "Example showing different cursor styles (line, block, underscore).",
    registryDependencies: ["@magicui/typing-animation"],
    files: [
      {
        path: "example/typing-animation-demo-8.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "scroll-based-velocity-demo",
    type: "registry:example",
    title: "Scroll Based Velocity Demo",
    description: "Example showing text speed changes based on scroll velocity.",
    registryDependencies: ["@magicui/scroll-based-velocity"],
    files: [
      {
        path: "example/scroll-based-velocity-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "scroll-based-velocity-images-demo",
    type: "registry:example",
    title: "Scroll Based Velocity Images",
    description:
      "Example showing Unsplash images scrolling with speed reacting to scroll velocity.",
    registryDependencies: ["@magicui/scroll-based-velocity"],
    files: [
      {
        path: "example/scroll-based-velocity-images-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "sparkles-text-demo",
    type: "registry:example",
    title: "Sparkles Text Demo",
    description: "Example showing text with animated sparkle effects.",
    registryDependencies: ["@magicui/sparkles-text"],
    files: [
      {
        path: "example/sparkles-text-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "spinning-text-demo",
    type: "registry:example",
    title: "Spinning Text Demo",
    description: "Example showing spinning text animation.",
    registryDependencies: ["@magicui/spinning-text"],
    files: [
      {
        path: "example/spinning-text-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "spinning-text-demo-2",
    type: "registry:example",
    title: "Spinning Text Demo 2",
    description: "Example showing spinning text animation.",
    registryDependencies: ["@magicui/spinning-text"],
    files: [
      {
        path: "example/spinning-text-demo-2.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "comic-text-demo",
    type: "registry:example",
    title: "Comic Text Demo",
    description: "Example showing comic text animation.",
    registryDependencies: ["@magicui/comic-text"],
    files: [
      {
        path: "example/comic-text-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "icon-cloud-demo",
    type: "registry:example",
    title: "Icon Cloud Demo",
    description: "Example showing an interactive 3D icon cloud.",
    registryDependencies: ["@magicui/icon-cloud"],
    files: [
      {
        path: "example/icon-cloud-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "icon-cloud-demo-2",
    type: "registry:example",
    title: "Icon Cloud Demo 2",
    description: "Second example showing an interactive 3D icon cloud.",
    registryDependencies: ["@magicui/icon-cloud"],
    files: [
      {
        path: "example/icon-cloud-demo-2.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "icon-cloud-demo-3",
    type: "registry:example",
    title: "Icon Cloud Demo 3",
    description: "Third example showing an interactive 3D icon cloud.",
    registryDependencies: ["@magicui/icon-cloud"],
    files: [
      {
        path: "example/icon-cloud-demo-3.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "text-animate-demo",
    type: "registry:example",
    title: "Text Animate Demo",
    description: "Example showing various text animations.",
    registryDependencies: ["@magicui/text-animate"],
    files: [
      {
        path: "example/text-animate-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "text-animate-demo-2",
    type: "registry:example",
    title: "Text Animate Demo 2",
    description: "Second example showing various text animations.",
    registryDependencies: ["@magicui/text-animate"],
    files: [
      {
        path: "example/text-animate-demo-2.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "text-animate-demo-3",
    type: "registry:example",
    title: "Text Animate Demo 3",
    description: "Third example showing various text animations.",
    registryDependencies: ["@magicui/text-animate"],
    files: [
      {
        path: "example/text-animate-demo-3.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "text-animate-demo-4",
    type: "registry:example",
    title: "Text Animate Demo 4",
    description: "Fourth example showing various text animations.",
    registryDependencies: ["@magicui/text-animate"],
    files: [
      {
        path: "example/text-animate-demo-4.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "text-animate-demo-5",
    type: "registry:example",
    title: "Text Animate Demo 5",
    description: "Fifth example showing various text animations.",
    registryDependencies: ["@magicui/text-animate"],
    files: [
      {
        path: "example/text-animate-demo-5.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "text-animate-demo-6",
    type: "registry:example",
    title: "Text Animate Demo 6",
    description: "Sixth example showing various text animations.",
    registryDependencies: ["@magicui/text-animate"],
    files: [
      {
        path: "example/text-animate-demo-6.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "text-animate-demo-7",
    type: "registry:example",
    title: "Text Animate Demo 7",
    description: "Seventh example showing various text animations.",
    registryDependencies: ["@magicui/text-animate"],
    files: [
      {
        path: "example/text-animate-demo-7.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "text-animate-demo-8",
    type: "registry:example",
    title: "Text Animate Demo 8",
    description: "Eighth example showing various text animations.",
    registryDependencies: ["@magicui/text-animate"],
    files: [
      {
        path: "example/text-animate-demo-8.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "text-animate-demo-9",
    type: "registry:example",
    title: "Text Animate Demo 9",
    description: "Ninth example showing various text animations.",
    registryDependencies: ["@magicui/text-animate"],
    files: [
      {
        path: "example/text-animate-demo-9.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "shiny-button-demo",
    type: "registry:example",
    title: "Shiny Button Demo",
    description: "Example showing a shiny button with dynamic styles.",
    registryDependencies: ["@magicui/shiny-button"],
    files: [
      {
        path: "example/shiny-button-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "animated-circular-progress-bar-demo",
    type: "registry:example",
    title: "Animated Circular Progress Bar Demo",
    description: "Example showing an animated circular progress gauge.",
    registryDependencies: ["@magicui/animated-circular-progress-bar"],
    files: [
      {
        path: "example/animated-circular-progress-bar-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "shine-border-demo",
    type: "registry:example",
    title: "Shine Border Demo",
    description: "Example showing an animated shining border effect.",
    registryDependencies: [
      "@magicui/shine-border",
      "button",
      "card",
      "input",
      "label",
    ],
    files: [
      {
        path: "example/shine-border-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "shine-border-demo-2",
    type: "registry:example",
    title: "Shine Border Demo 2",
    description: "Second example showing an animated shining border effect.",
    registryDependencies: [
      "@magicui/shine-border",
      "button",
      "card",
      "input",
      "label",
    ],
    dependencies: ["next-themes"],
    files: [
      {
        path: "example/shine-border-demo-2.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "confetti-demo",
    type: "registry:example",
    title: "Confetti Demo",
    description: "Example showing confetti animations for celebrations.",
    registryDependencies: ["@magicui/confetti"],
    files: [
      {
        path: "example/confetti-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "confetti-basic-cannon",
    type: "registry:example",
    title: "Confetti Basic Cannon",
    description: "Example showing basic confetti cannon animation.",
    registryDependencies: ["@magicui/confetti"],
    files: [
      {
        path: "example/confetti-basic-cannon.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "confetti-random-direction",
    type: "registry:example",
    title: "Confetti Random Direction",
    description: "Example showing confetti with random directions.",
    registryDependencies: ["@magicui/confetti"],
    files: [
      {
        path: "example/confetti-random-direction.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "confetti-fireworks",
    type: "registry:example",
    title: "Confetti Fireworks",
    description: "Example showing fireworks-style confetti animation.",
    registryDependencies: ["@magicui/confetti", "button"],
    files: [
      {
        path: "example/confetti-fireworks.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "confetti-stars",
    type: "registry:example",
    title: "Confetti Stars",
    description: "Example showing star-shaped confetti animation.",
    registryDependencies: ["@magicui/confetti", "button"],
    files: [
      {
        path: "example/confetti-stars.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "confetti-side-cannons",
    type: "registry:example",
    title: "Confetti Side Cannons",
    description: "Example showing side-mounted confetti cannons.",
    registryDependencies: ["@magicui/confetti", "button"],
    files: [
      {
        path: "example/confetti-side-cannons.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "confetti-custom-shapes",
    type: "registry:example",
    title: "Confetti Custom Shapes",
    description: "Example showing confetti with custom shape particles.",
    registryDependencies: ["@magicui/confetti", "button"],
    files: [
      {
        path: "example/confetti-custom-shapes.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "confetti-emoji",
    type: "registry:example",
    title: "Confetti Emoji",
    description: "Example showing confetti with emoji particles.",
    registryDependencies: ["@magicui/confetti", "button"],
    files: [
      {
        path: "example/confetti-emoji.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "cool-mode-demo",
    type: "registry:example",
    title: "Cool Mode Demo",
    description: "Example showing cool mode effect for buttons and links.",
    registryDependencies: ["@magicui/cool-mode", "button"],
    files: [
      {
        path: "example/cool-mode-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "cool-mode-custom",
    type: "registry:example",
    title: "Cool Mode Custom",
    description: "Example showing customized cool mode effects.",
    registryDependencies: ["@magicui/cool-mode", "button"],
    files: [
      {
        path: "example/cool-mode-custom.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "pulsating-button-demo",
    type: "registry:example",
    title: "Pulsating Button Demo",
    description: "Example showing an animated pulsating button.",
    registryDependencies: ["@magicui/pulsating-button"],
    files: [
      {
        path: "example/pulsating-button-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "pulsating-button-demo-2",
    type: "registry:example",
    title: "Pulsating Button Demo 2",
    description:
      "Example showing an animated pulsating button with a ripple varaint.",
    registryDependencies: ["@magicui/pulsating-button"],
    files: [
      {
        path: "example/pulsating-button-demo-2.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "ripple-button-demo",
    type: "registry:example",
    title: "Ripple Button Demo",
    description: "Example showing an animated button with ripple effect.",
    registryDependencies: ["@magicui/ripple-button"],
    files: [
      {
        path: "example/ripple-button-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "ripple-button-shader-prism",
    type: "registry:example",
    title: "Prism Ripple Button Shader",
    description:
      "Press black glass to send out a ring of light that splits into color at its edge.",
    registryDependencies: [
      "@magicui/ripple-button-shader",
      "@magicui/ripple-button",
    ],
    dependencies: ["lucide-react"],
    files: [
      {
        path: "example/ripple-button-shader-prism.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "ripple-button-shader-mercury",
    type: "registry:example",
    title: "Mercury Ripple Button Shader",
    description: "Press liquid metal to roll waves through its reflections.",
    registryDependencies: [
      "@magicui/ripple-button-shader",
      "@magicui/ripple-button",
    ],
    files: [
      {
        path: "example/ripple-button-shader-mercury.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "ripple-button-shader-ember",
    type: "registry:example",
    title: "Ember Ripple Button Shader",
    description: "Press to send a heat front across glowing embers.",
    registryDependencies: [
      "@magicui/ripple-button-shader",
      "@magicui/ripple-button",
    ],
    dependencies: ["lucide-react"],
    files: [
      {
        path: "example/ripple-button-shader-ember.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "ripple-button-shader-contour",
    type: "registry:example",
    title: "Contour Ripple Button Shader",
    description:
      "Press to bend the engraved lines as a wave passes under them.",
    registryDependencies: [
      "@magicui/ripple-button-shader",
      "@magicui/ripple-button",
    ],
    files: [
      {
        path: "example/ripple-button-shader-contour.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "ripple-button-shader-liquid",
    type: "registry:example",
    title: "Liquid Ripple Button Shader",
    description: "Press blue glass to spread damped waves across its surface.",
    registryDependencies: [
      "@magicui/ripple-button-shader",
      "@magicui/ripple-button",
    ],
    dependencies: ["lucide-react"],
    files: [
      {
        path: "example/ripple-button-shader-liquid.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "ripple-button-shader-matrix",
    type: "registry:example",
    title: "Matrix Ripple Button Shader",
    description:
      "Press to light and swell a grid of LEDs in an expanding ring.",
    registryDependencies: [
      "@magicui/ripple-button-shader",
      "@magicui/ripple-button",
    ],
    dependencies: ["lucide-react"],
    files: [
      {
        path: "example/ripple-button-shader-matrix.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "ripple-button-arcade",
    type: "registry:example",
    title: "Arcade Ripple Button",
    description:
      "Collect a coin with each press. A diamond ripple spreads behind the score.",
    registryDependencies: ["@magicui/ripple-button"],
    dependencies: ["motion"],
    files: [
      {
        path: "example/ripple-button-arcade.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "file-tree-demo",
    type: "registry:example",
    title: "File Tree Demo",
    description:
      "Example showing a component that displays folder and file structure.",
    registryDependencies: ["@magicui/file-tree"],
    files: [
      {
        path: "example/file-tree-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "blur-fade-demo",
    type: "registry:example",
    title: "Blur Fade Demo",
    description: "Example showing blur fade in and out animations.",
    registryDependencies: ["@magicui/blur-fade"],
    files: [
      {
        path: "example/blur-fade-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "blur-fade-text-demo",
    type: "registry:example",
    title: "Blur Fade Text Demo",
    description: "Example showing blur fade animations with text.",
    registryDependencies: ["@magicui/blur-fade"],
    files: [
      {
        path: "example/blur-fade-text-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "safari-demo",
    type: "registry:example",
    title: "Safari Demo",
    description: "Example showing a Safari browser mockup.",
    registryDependencies: ["@magicui/safari"],
    files: [
      {
        path: "example/safari-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "safari-demo-2",
    type: "registry:example",
    title: "Safari Demo 2",
    description: "Second example showing a Safari browser mockup.",
    registryDependencies: ["@magicui/safari"],
    files: [
      {
        path: "example/safari-demo-2.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "safari-demo-3",
    type: "registry:example",
    title: "Safari Demo 3",
    description: "Third example showing a Safari browser mockup.",
    registryDependencies: ["@magicui/safari"],
    files: [
      {
        path: "example/safari-demo-3.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "safari-demo-4",
    type: "registry:example",
    title: "Safari Demo 4",
    description: "Fourth example showing a Safari browser mockup.",
    registryDependencies: ["@magicui/safari"],
    files: [
      {
        path: "example/safari-demo-4.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "iphone-demo",
    type: "registry:example",
    title: "iPhone Demo",
    description: "Example showing an iPhone mockup.",
    dependencies: ["lucide-react"],
    registryDependencies: ["@magicui/iphone"],
    files: [
      {
        path: "example/iphone-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "iphone-demo-2",
    type: "registry:example",
    title: "iPhone Demo 2",
    description: "Second example showing an iPhone mockup.",
    registryDependencies: ["@magicui/iphone"],
    files: [
      {
        path: "example/iphone-demo-2.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "iphone-demo-3",
    type: "registry:example",
    title: "iPhone Demo 3",
    description: "Third example showing an iPhone mockup.",
    registryDependencies: ["@magicui/iphone"],
    files: [
      {
        path: "example/iphone-demo-3.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "rainbow-button-demo",
    type: "registry:example",
    title: "Rainbow Button Demo",
    description: "Example showing an animated button with rainbow effect.",
    registryDependencies: ["@magicui/rainbow-button"],
    files: [
      {
        path: "example/rainbow-button-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "rainbow-button-demo-2",
    type: "registry:example",
    title: "Rainbow Button Demo 2",
    description: "Example showing an animated button with rainbow effect.",
    registryDependencies: ["@magicui/rainbow-button"],
    files: [
      {
        path: "example/rainbow-button-demo-2.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "rainbow-button-intelligence",
    type: "registry:example",
    title: "Intelligence Rainbow Button",
    description:
      "Spectral light circles a black glass pill and speeds up while it thinks.",
    registryDependencies: ["@magicui/rainbow-button"],
    dependencies: ["motion"],
    files: [
      {
        path: "example/rainbow-button-intelligence.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "rainbow-button-dispersion",
    type: "registry:example",
    title: "Dispersion Rainbow Button",
    description:
      "A smoked glass lens that splits light into color as it bends around the edge.",
    registryDependencies: ["@magicui/rainbow-button"],
    dependencies: ["motion", "lucide-react"],
    files: [
      {
        path: "example/rainbow-button-dispersion.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "rainbow-button-oil-slick",
    type: "registry:example",
    title: "Oil Slick Rainbow Button",
    description:
      "An iridescent film dents under the pointer and changes color when you upgrade.",
    registryDependencies: ["@magicui/rainbow-button"],
    dependencies: ["motion", "lucide-react"],
    files: [
      {
        path: "example/rainbow-button-oil-slick.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "rainbow-button-fluted",
    type: "registry:example",
    title: "Fluted Glass Rainbow Button",
    description:
      "Ribs of fluted glass compress in a wave and bend the spectrum behind them.",
    registryDependencies: ["@magicui/rainbow-button"],
    dependencies: ["motion"],
    files: [
      { path: "example/rainbow-button-fluted.tsx", type: "registry:example" },
    ],
  },
  {
    name: "rainbow-button-mesh",
    type: "registry:example",
    title: "Grain Mesh Rainbow Button",
    description:
      "A grainy mesh gradient floods from the pointer to confirm a subscription.",
    registryDependencies: ["@magicui/rainbow-button"],
    dependencies: ["motion", "lucide-react"],
    files: [
      { path: "example/rainbow-button-mesh.tsx", type: "registry:example" },
    ],
  },
  {
    name: "rainbow-button-projection",
    type: "registry:example",
    title: "Projection Rainbow Button",
    description:
      "A light slit ignites under the pointer and casts color below the button.",
    registryDependencies: ["@magicui/rainbow-button"],
    dependencies: ["motion"],
    files: [
      {
        path: "example/rainbow-button-projection.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "interactive-hover-button-demo",
    type: "registry:example",
    title: "Interactive Hover Button Demo",
    description: "Example showing an interactive button with hover effects.",
    registryDependencies: ["@magicui/interactive-hover-button"],
    files: [
      {
        path: "example/interactive-hover-button-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "terminal-demo",
    type: "registry:example",
    title: "Terminal Demo",
    description: "Example showing a terminal with animated text.",
    registryDependencies: ["@magicui/terminal"],
    files: [
      {
        path: "example/terminal-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "terminal-demo-2",
    type: "registry:example",
    title: "Terminal Demo",
    description:
      "Example showing a terminal with animated text and custom delays",
    registryDependencies: ["@magicui/terminal"],
    files: [
      {
        path: "example/terminal-demo-2.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "video-text-demo",
    type: "registry:example",
    title: "Video Text Demo",
    description: "Example showing text with a video background.",
    registryDependencies: ["@magicui/video-text"],
    files: [
      {
        path: "example/video-text-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "pixel-image-demo",
    type: "registry:example",
    title: "Pixel Image Demo",
    description: "Example showing a pixelated image effect.",
    registryDependencies: ["@magicui/pixel-image"],
    files: [
      {
        path: "example/pixel-image-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "highlighter-demo",
    type: "registry:example",
    title: "Highlighter Demo",
    description: "Example showing the demo of a Highlighter",
    registryDependencies: ["@magicui/highlighter"],
    files: [
      {
        path: "example/highlighter-demo.tsx",
        type: "registry:example",
      },
      {
        path: "magicui/highlighter.tsx",
        type: "registry:ui",
      },
    ],
    dependencies: ["motion", "rough-notation"],
  },
  {
    name: "animated-theme-toggler-demo",
    type: "registry:example",
    title: "Animated Theme Toggler Demo",
    description: "Example showing animation while changing the theme.",
    registryDependencies: ["@magicui/animated-theme-toggler"],
    files: [
      {
        path: "example/animated-theme-toggler-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "animated-theme-toggler-square-demo",
    type: "registry:example",
    title: "Animated Theme Toggler — Square",
    description: "Theme transition with a square clip reveal.",
    registryDependencies: ["@magicui/animated-theme-toggler"],
    files: [
      {
        path: "example/animated-theme-toggler-square-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "animated-theme-toggler-diamond-demo",
    type: "registry:example",
    title: "Animated Theme Toggler — Diamond",
    description: "Theme transition with a diamond-shaped clip reveal.",
    registryDependencies: ["@magicui/animated-theme-toggler"],
    files: [
      {
        path: "example/animated-theme-toggler-diamond-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "animated-theme-toggler-rectangle-demo",
    type: "registry:example",
    title: "Animated Theme Toggler — Rectangle",
    description: "Theme transition with a rectangle clip reveal.",
    registryDependencies: ["@magicui/animated-theme-toggler"],
    files: [
      {
        path: "example/animated-theme-toggler-rectangle-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "animated-theme-toggler-hexagon-demo",
    type: "registry:example",
    title: "Animated Theme Toggler — Hexagon",
    description: "Theme transition with a hexagon clip reveal.",
    registryDependencies: ["@magicui/animated-theme-toggler"],
    files: [
      {
        path: "example/animated-theme-toggler-hexagon-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "animated-theme-toggler-triangle-demo",
    type: "registry:example",
    title: "Animated Theme Toggler — Triangle",
    description: "Theme transition with a triangle clip reveal.",
    registryDependencies: ["@magicui/animated-theme-toggler"],
    files: [
      {
        path: "example/animated-theme-toggler-triangle-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "animated-theme-toggler-star-demo",
    type: "registry:example",
    title: "Animated Theme Toggler — Star",
    description: "Theme transition with a star-shaped clip reveal.",
    registryDependencies: ["@magicui/animated-theme-toggler"],
    files: [
      {
        path: "example/animated-theme-toggler-star-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "animated-theme-toggler-next-themes-demo",
    type: "registry:example",
    title: "Animated Theme Toggler — next-themes",
    description:
      "Controlled usage with next-themes so useTheme() subscribers stay in sync on toggle.",
    registryDependencies: ["@magicui/animated-theme-toggler"],
    dependencies: ["next-themes"],
    files: [
      {
        path: "example/animated-theme-toggler-next-themes-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "light-rays-demo",
    description:
      "Demo of the light-rays component showcasing animated light rays",
    type: "registry:example",
    registryDependencies: ["@magicui/light-rays"],
    files: [
      {
        path: "example/light-rays-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "dotted-map-demo",
    type: "registry:example",
    title: "Dotted Map Demo",
    description: "Example showing a dotted map.",
    registryDependencies: ["@magicui/dotted-map"],
    dependencies: ["countries-list"],
    files: [
      {
        path: "example/dotted-map-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "dotted-map-demo-2",
    type: "registry:example",
    title: "Dotted Map Demo 2",
    description: "Example showing a dotted map.",
    registryDependencies: ["@magicui/dotted-map"],
    files: [
      {
        path: "example/dotted-map-demo-2.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "dotted-map-demo-3",
    type: "registry:example",
    title: "Dotted Map Demo 3",
    description: "Example showing a dotted map with pulse animation.",
    registryDependencies: ["@magicui/dotted-map"],
    files: [
      {
        path: "example/dotted-map-demo-3.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "backlight-video-demo",
    description: "An example of the backlight component with a video.",
    type: "registry:example",
    registryDependencies: ["@magicui/backlight"],
    files: [
      {
        path: "example/backlight-video-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "backlight-now-playing",
    description:
      "An example of the backlight component with a music player whose glow follows the album cover.",
    type: "registry:example",
    dependencies: ["motion", "lucide-react"],
    registryDependencies: ["@magicui/backlight"],
    files: [
      {
        path: "example/backlight-now-playing.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "backlight-prompt",
    description:
      "An example of the backlight component with a prompt box with a moving color glow.",
    type: "registry:example",
    dependencies: ["motion", "lucide-react"],
    registryDependencies: ["@magicui/backlight"],
    files: [
      {
        path: "example/backlight-prompt.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "backlight-neon",
    description:
      "An example of the backlight component with a neon sign that you can switch on and off.",
    type: "registry:example",
    dependencies: ["motion"],
    registryDependencies: ["@magicui/backlight"],
    files: [
      {
        path: "example/backlight-neon.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "backlight-orb",
    description: "An example of the backlight component with a voice orb.",
    type: "registry:example",
    dependencies: ["motion"],
    registryDependencies: ["@magicui/backlight"],
    files: [
      {
        path: "example/backlight-orb.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "backlight-scenes",
    description:
      "An example of the backlight component with a photo picker whose glow follows the photo.",
    type: "registry:example",
    dependencies: ["motion"],
    registryDependencies: ["@magicui/backlight"],
    files: [
      {
        path: "example/backlight-scenes.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "backlight-card",
    description:
      "An example of the backlight component with a payment card that tilts.",
    type: "registry:example",
    dependencies: ["motion", "lucide-react"],
    registryDependencies: ["@magicui/backlight"],
    files: [
      {
        path: "example/backlight-card.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "backlight-iphone",
    description:
      "An example of the backlight component with an iPhone that glows from its screen.",
    type: "registry:example",
    registryDependencies: ["@magicui/backlight", "@magicui/iphone"],
    files: [
      {
        path: "example/backlight-iphone.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "kinetic-text-demo",
    description: "An example of the kinetic text component.",
    type: "registry:example",
    registryDependencies: ["@magicui/kinetic-text"],
    files: [
      {
        path: "example/kinetic-text-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "text-3d-flip-demo",
    type: "registry:example",
    title: "Text 3D Flip Demo",
    description:
      "Example showing a 3D text animation that rotates each letter on hover.",
    registryDependencies: ["@magicui/text-3d-flip"],
    files: [
      {
        path: "example/text-3d-flip-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "text-3d-flip-demo-2",
    type: "registry:example",
    title: "Text 3D Flip Demo 2",
    description: "Example showing a 3D text flip with stagger from center.",
    registryDependencies: ["@magicui/text-3d-flip"],
    files: [
      {
        path: "example/text-3d-flip-demo-2.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "floating-3d-particles-demo",
    type: "registry:example",
    title: "Floating 3D Particles Demo",
    description:
      "Example showing a floating 3D particle field behind hero content.",
    registryDependencies: ["@magicui/floating-3d-particles"],
    dependencies: ["lucide-react", "next-themes"],
    files: [
      {
        path: "example/floating-3d-particles-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "floating-3d-particles-demo-2",
    type: "registry:example",
    title: "Floating 3D Particles Demo 2",
    description:
      "Example showing the particle field as a standalone background.",
    registryDependencies: ["@magicui/floating-3d-particles"],
    dependencies: ["next-themes"],
    files: [
      {
        path: "example/floating-3d-particles-demo-2.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "dither-demo",
    type: "registry:example",
    title: "Dither Demo",
    description:
      "A hero section on a violet dither horizon. CSS variables switch its colors between the light and dark themes.",
    registryDependencies: ["@magicui/dither"],
    files: [
      {
        path: "example/dither-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "dither-card-demo",
    type: "registry:example",
    title: "Dither Card Demo",
    description:
      "Bento grid of feature cards, each on a quiet dither pattern in the muted foreground color.",
    registryDependencies: ["@magicui/dither"],
    files: [
      {
        path: "example/dither-card-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "dither-text-demo",
    type: "registry:example",
    title: "Dither Text Demo",
    description:
      "A large heading filled with a cloud dither through a mix-blend-mode overlay.",
    registryDependencies: ["@magicui/dither"],
    files: [
      {
        path: "example/dither-text-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "dither-image-demo",
    type: "registry:example",
    title: "Dither Image Demo",
    description:
      "A landscape photo dithered into 2px dots in three warm colors.",
    registryDependencies: ["@magicui/dither"],
    files: [
      {
        path: "example/dither-image-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "dither-pointer-demo",
    type: "registry:example",
    title: "Dither Pointer Demo",
    description:
      "A quiet cloud field that brightens under the mouse, the pen or a held finger, with a button that turns mouse interaction on and off.",
    registryDependencies: ["@magicui/dither"],
    files: [
      {
        path: "example/dither-pointer-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "dither-patterns-demo",
    type: "registry:example",
    title: "Dither Patterns Demo",
    description:
      "All 17 patterns from `DITHER_PATTERNS` as same-size tiles, each labelled with its pattern id.",
    registryDependencies: ["@magicui/dither"],
    files: [
      {
        path: "example/dither-patterns-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "dither-shader-demo",
    type: "registry:example",
    title: "Dither Shader Demo",
    description:
      "Your own GLSL field, warped ribbons in the primary color, through the `shader` prop.",
    registryDependencies: ["@magicui/dither"],
    files: [
      {
        path: "example/dither-shader-demo.tsx",
        type: "registry:example",
      },
    ],
  },
]
