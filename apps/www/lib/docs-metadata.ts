interface DocMetadata {
  title: string
  description: string
  related: string[]
}

export const docsMetadata: Partial<Record<string, DocMetadata>> = {
  "/docs": {
    title: "React Component and Template Documentation",
    description:
      "Get started with Magic UI. Explore React components, blocks, and templates you can copy into a landing page and customize with Tailwind CSS.",
    related: ["bento-grid", "marquee", "shimmer-button"],
  },
  "/docs/mcp": {
    title: "MCP Server Setup for Coding Agents",
    description:
      "Connect the Magic UI MCP server to Cursor, Claude Code, or Codex so your agent can browse components, read source code, and find install commands.",
    related: ["blur-fade", "grid-pattern", "marquee"],
  },
  "/docs/templates/portfolio": {
    title: "Free Next.js Developer Portfolio Template",
    description:
      "Preview a developer portfolio built with Next.js and Tailwind CSS. Get the source on GitHub and add your projects, work history, and blog posts.",
    related: ["dock", "blur-fade", "animated-theme-toggler"],
  },
  "/docs/components/animated-beam": {
    title: "Animated Beam for React Integration Diagrams",
    description:
      "Connect icons with animated SVG paths in React. See how to curve a beam, reverse its direction, or connect several inputs to one destination.",
    related: ["orbiting-circles", "icon-cloud", "bento-grid"],
  },
  "/docs/components/animated-theme-toggler": {
    title: "Animated Theme Toggler for Light and Dark Mode",
    description:
      "Switch between light and dark mode with the View Transitions API. Choose a transition shape and start it at the button or the center of the screen.",
    related: ["dock", "ripple-button"],
  },
  "/docs/components/bento-grid": {
    title: "Bento Grid Layout with React and Tailwind CSS",
    description:
      "Build a responsive feature grid with BentoGrid and BentoCard. Use Tailwind CSS to size cards and add icons, animated backgrounds, and links.",
    related: ["marquee", "animated-list", "animated-beam"],
  },
  "/docs/components/blur-fade": {
    title: "Blur Fade Animation on Scroll for React",
    description:
      "Reveal text or images as they enter the viewport. Set the blur, direction, and duration, or stagger several elements with a delay.",
    related: ["text-animate", "text-reveal", "animated-list"],
  },
  "/docs/components/border-beam": {
    title: "Border Beam Animation for React Cards",
    description:
      "Animate a beam of light around a card. Change its size and gradient, reverse its direction, or run two beams along the same border.",
    related: ["shine-border", "neon-gradient-card", "shimmer-button"],
  },
  "/docs/components/confetti": {
    title: "React Confetti Button and Canvas Effects",
    description:
      "Trigger confetti on a button click or fire it from code. Try fireworks, stars, and side cannons with the canvas-confetti examples.",
    related: ["cool-mode", "sparkles-text", "ripple-button"],
  },
  "/docs/components/dither": {
    title: "React Dither Effects for Images and Video",
    description:
      "Apply Bayer dithering to an image or video. Create an animated dot pattern with a preset, your theme colors, or a custom GLSL shader.",
    related: ["pixel-image", "dot-pattern", "noise-texture"],
  },
  "/docs/components/dock": {
    title: "macOS Dock with Hover Magnification in React",
    description:
      "Build a row of navigation icons that grow as the pointer approaches. Adjust the icon size, magnification, and alignment in the React dock.",
    related: ["animated-theme-toggler", "smooth-cursor"],
  },
  "/docs/components/file-tree": {
    title: "React File Tree with Collapsible Folders",
    description:
      "Display a project directory as an interactive tree. Nest files and folders, set the initial selection, and expand or collapse all folders.",
    related: ["terminal", "code-comparison"],
  },
  "/docs/components/globe": {
    title: "Interactive 3D Globe for React with WebGL",
    description:
      "Add a rotating globe that visitors can drag. Place markers at geographic coordinates and customize the globe colors with COBE.",
    related: ["dotted-map", "icon-cloud", "orbiting-circles"],
  },
  "/docs/components/iphone": {
    title: "iPhone Mockup Frame for React",
    description:
      "Show a screenshot, video, or live React interface inside a responsive iPhone frame. See how to set a video poster and control autoplay.",
    related: ["android", "safari"],
  },
  "/docs/components/marquee": {
    title: "Infinite Scrolling Marquee for React and Tailwind CSS",
    description:
      "Loop logos, reviews, or images in a horizontal or vertical marquee. Reverse the scroll direction, pause on hover, or try the 3D layout.",
    related: ["scroll-based-velocity", "lens", "bento-grid"],
  },
  "/docs/components/particles": {
    title: "Interactive Particle Background for React",
    description:
      "Draw floating particles on a canvas that respond to mouse movement. Set the particle count, size, color, and speed for your background.",
    related: ["floating-3d-particles", "meteors", "warp-background"],
  },
  "/docs/components/shimmer-button": {
    title: "React Shimmer Button with an Animated Border",
    description:
      "Move a shimmer around a button with CSS. Customize its color, width, and speed, or try the glossy, aurora, and titanium button examples.",
    related: ["shiny-button", "rainbow-button", "border-beam"],
  },
  "/docs/components/shine-border": {
    title: "Shine Border Gradient Animation for React",
    description:
      "Give a card an animated border with one color or a gradient. Set the border width and control how long each shine takes.",
    related: ["border-beam", "neon-gradient-card", "magic-card"],
  },
  "/docs/components/smooth-cursor": {
    title: "Smooth Cursor with Spring Physics for React",
    description:
      "Create a custom cursor that turns as it moves. Tune the spring stiffness and damping, and keep the text cursor over inputs.",
    related: ["pointer", "lens", "dock"],
  },
  "/docs/components/terminal": {
    title: "Animated Terminal for React Command Line Demos",
    description:
      "Show a command and its output in a macOS-style terminal. Animate typed commands and set delays between lines of output.",
    related: ["typing-animation", "file-tree", "code-comparison"],
  },
  "/docs/components/text-animate": {
    title: "React Text Animation by Word, Line, or Character",
    description:
      "Animate a heading one word, line, or character at a time. Try blur, slide, scale, and fade effects, or define custom Motion variants.",
    related: ["blur-fade", "typing-animation", "word-rotate"],
  },
  "/docs/components/typing-animation": {
    title: "Typing Animation and Typewriter Effect for React",
    description:
      "Type a sentence or loop through a list of words. Set separate typing and deletion speeds, hide the cursor, or start the effect on scroll.",
    related: ["word-rotate", "text-animate", "terminal"],
  },
  "/docs/components/warp-background": {
    title: "Warp Background with a 3D Perspective Grid in React",
    description:
      "Frame a card with a perspective grid and moving beams of light. Adjust the depth, grid color, and number of beams on each side.",
    related: ["retro-grid", "light-rays", "particles"],
  },
}
