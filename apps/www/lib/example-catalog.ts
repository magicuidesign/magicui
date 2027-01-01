export interface ExampleLink {
  slug: string
  title: string
  description: string
}

interface Example extends ExampleLink {
  demo: string
}

interface Guide extends Example {
  how: string
  adapt: string
}

export const guides = [
  {
    slug: "responsive-bento-grid",
    title: "Responsive bento grid",
    description:
      "Build a pattern gallery with one full-width card above two smaller cards. Resize the gallery to see the cards stack.",
    demo: "bento-demo-patterns",
    how: "The wrapper sets a Tailwind container query. At 32rem of available width, @lg:grid-cols-2 switches the grid to two columns. The first card spans the full row with col-span-full. The other cards each use col-span-1.",
    adapt:
      "Put the most important card first in the patterns array so it also comes first on phones and in the tab order. Replace each pattern and link together. Keep auto-rows-auto so longer descriptions can wrap.",
  },
  {
    slug: "infinite-logo-carousel",
    title: "Infinite logo carousel",
    description:
      "Build a looping carousel of integration logos. Drag the arc to an app, then select Connect to simulate a connection.",
    demo: "marquee-integrations",
    how: "Marquee repeats the logos on a straight track. The demo pauses the CSS animation and sets its position as you drag. A transform places each logo on an arc. The centered logo determines the name and description below it.",
    adapt:
      "Replace the entries in the apps array. Give each app a unique name because the toggle stores names. Focus on the button to pause automatic rotation. If visitors must choose a specific app, also offer a keyboard-accessible list.",
  },
  {
    slug: "testimonial-marquee",
    title: "Testimonial marquee",
    description:
      "Let visitors choose a question and bring matching customer reviews into view. Select the same question again to clear it.",
    demo: "marquee-reviews",
    how: "Each column contains a review for every topic. The buttons select a topic and move the matching card to the center of each visible column. A live region announces the matching quotes.",
    adapt:
      "Start with the questions your customers ask before they buy. Keep one answer per topic in each column so the first column works alone on a phone. Wrap the key phrase in asterisks to highlight it.",
  },
  {
    slug: "vertical-marquee",
    title: "Vertical marquee",
    description:
      "Scroll two columns of review cards in opposite directions beside a pricing table or a sign-up form.",
    demo: "marquee-demo-vertical",
    how: "Both tracks use vertical. The second also uses reverse. The 500px wrapper clips the tracks and two gradients soften the edges. Hover over a column to pause it independently.",
    adapt:
      "Change the wrapper height to match the neighboring content. Increase --duration for longer quotes. Keep a static list nearby if readers need every quote, since reduced motion stops the tracks.",
  },
  {
    slug: "3d-marquee",
    title: "3D marquee",
    description:
      "Tilt a wall of reviews behind a hero section with CSS perspective. The cards move on vertical tracks.",
    demo: "marquee-3d",
    how: "The outer frame sets a 300px perspective. One transform tilts all four columns together so they share a vanishing point. The inner columns reverse direction while the outer columns move forward.",
    adapt:
      "Increase the perspective distance for a flatter wall. Adjust the horizontal translation after you change the card width. Keep essential quotes outside the tilted frame because its edges crop cards on narrow screens.",
  },
  {
    slug: "animated-routing-diagram",
    title: "Animated routing diagram",
    description:
      "Show how a request moves from one source to a changing destination. The active node and the beam switch together.",
    demo: "animated-beam-routing",
    how: "The source keeps one ref. Only the active destination gets the target ref. Changing the beam key starts a single pass to the new node every 1.8 seconds while the diagram is in view.",
    adapt:
      "Replace the timer with the selected route in your app. Give each destination a visible name and mark the active one in text. With reduced motion, the demo keeps the first route in view.",
  },
  {
    slug: "connection-status-button",
    title: "Connection status button",
    description:
      "Try a Connect button that changes its label, signal bars, and sweep speed when you press it. The connection is simulated.",
    demo: "shimmer-button-sonar",
    how: "One state value controls the visible label and aria-pressed. The accessible name stays the same. Tailwind styles on the child elements read the pressed state to change the radar sweep.",
    adapt:
      "Use the result of your connection request to set the pressed state. Disable the button while you wait and show a retry message if the request fails. Keep the label visible when motion is off.",
  },
  {
    slug: "circular-upload-progress",
    title: "Circular upload progress",
    description:
      "Show the percentage of an upload inside a progress ring. The demo simulates an upload in ten-point steps.",
    demo: "animated-circular-progress-bar-demo",
    how: "The example updates the value every two seconds and resets after 100. The ring converts the value into a percentage of the range and changes the length of the colored stroke.",
    adapt:
      "Replace the timer with the number of bytes sent. Set max to the total bytes and stop at completion. If the total is unknown, show a status message instead. Give the upload a name and expose its progress to screen readers.",
  },
  {
    slug: "animated-sign-in-card",
    title: "Animated sign-in card",
    description:
      "Add a moving gradient to a shadcn/ui sign-in card. Try the tab order with the fields empty. The demo does not authenticate users.",
    demo: "shine-border-demo",
    how: "The card provides a relative container for Shine Border. Its rounded edges clip the gradient. The border ignores pointer events so the labels and inputs still receive clicks.",
    adapt:
      "Set shineColor to your brand colors. Keep the focus ring distinct from the border. When you connect the form, put the submit button inside it or use the form attribute to associate it with the form.",
  },
  {
    slug: "payment-routes-globe",
    title: "Payment routes on a globe",
    description:
      "Compare international transfers on an interactive globe. Choose a currency pair to see sample amounts, cities, and transfer times.",
    demo: "globe-payments",
    how: "Each route pairs two cities with a midpoint for the arc. Choosing a route updates the text and turns the globe toward the selected cities. Reduced motion shows the destination immediately.",
    adapt:
      "Replace the sample routes with your own coordinates and formatted amounts. Keep the city names and timing in text so readers can compare routes without interpreting the map. Label estimated times as estimates.",
  },
] as const satisfies Guide[]

interface Collection extends Example {
  choices: [component: string, guidance: string][]
  related: (typeof guides)[number]["slug"][]
}

export const collections: Collection[] = [
  {
    slug: "react-animation-components",
    title: "React animation components",
    description:
      "Compare a data flow diagram, a sequence of notifications, and a continuous loop of logos. See how Animated Beam combines several inputs into one output.",
    demo: "animated-beam-demo",
    choices: [
      [
        "animated-beam",
        "Connect nodes when direction matters. Stagger each starting time to show which input arrives first.",
      ],
      [
        "animated-list",
        "Show a sequence of events when order matters. Keep the newest item visible and give readers time to scan each entry.",
      ],
      [
        "marquee",
        "Loop items that have equal importance, such as partner logos. Avoid a loop for a timeline with a first and last step.",
      ],
    ],
    related: ["animated-routing-diagram", "vertical-marquee", "3d-marquee"],
  },
  {
    slug: "animated-backgrounds",
    title: "Animated backgrounds",
    description:
      "Compare a moving horizon, a flat grid, and a particle field. The Retro Grid demo keeps the heading above the moving lines.",
    demo: "retro-grid-demo",
    choices: [
      [
        "retro-grid",
        "Use a horizon behind a short hero. Adjust the grid angle to keep the densest lines away from the heading.",
      ],
      [
        "animated-grid-pattern",
        "Use a low maximum opacity behind cards. Mask the edges so the pattern ends before the next section.",
      ],
      [
        "particles",
        "Reserve open space for particles. Reduce the quantity on small screens and check contrast in both themes.",
      ],
    ],
    related: ["3d-marquee", "payment-routes-globe"],
  },
  {
    slug: "react-text-animations",
    title: "React text animations",
    description:
      "Emphasize one word, reveal a sentence, or rotate a phrase. See how Aurora Text changes the color of a word without moving it.",
    demo: "aurora-text-demo",
    choices: [
      [
        "aurora-text",
        "Wrap only the word that carries the emphasis. Check the lightest color against the background.",
      ],
      [
        "text-animate",
        "Reveal a short introduction by word. Play it once so scrolling back does not interrupt reading.",
      ],
      [
        "word-rotate",
        "Rotate interchangeable endings. Reserve space for the longest option so nearby buttons stay still.",
      ],
    ],
    related: ["testimonial-marquee", "connection-status-button"],
  },
  {
    slug: "tailwind-buttons",
    title: "Tailwind buttons",
    description:
      "Use a moving border to draw attention or a ripple to confirm a press. Compare Tailwind button styles in light and dark mode.",
    demo: "rainbow-button-demo",
    choices: [
      [
        "rainbow-button",
        "Use the animated edge on the primary action. Give secondary actions a quiet outline.",
      ],
      [
        "ripple-button",
        "Use a ripple for immediate feedback on press. Keep a visible focus ring for keyboard users.",
      ],
      [
        "shimmer-button",
        "Match the shimmer color to the button background. Slow the sweep if it competes with a status label.",
      ],
    ],
    related: ["connection-status-button", "animated-sign-in-card"],
  },
  {
    slug: "react-loading-animations",
    title: "React loading animations",
    description:
      "Choose a loading indicator for an upload, a background task, or a sequence of steps. Preview a progress ring with simulated values.",
    demo: "animated-circular-progress-bar-demo",
    choices: [
      [
        "animated-circular-progress-bar",
        "Show a percentage when you know the total. Use actual completed work for the value and keep errors visible.",
      ],
      [
        "animated-shiny-text",
        "Use a short status such as “Saving changes” when completion time is unknown. Replace it with the result when the request ends.",
      ],
      [
        "animated-list",
        "List completed stages of a long import. Add a row when each stage finishes and name the step that failed.",
      ],
    ],
    related: ["circular-upload-progress", "connection-status-button"],
  },
  {
    slug: "animated-shadcn-ui-components",
    title: "Animated shadcn/ui components",
    description:
      "Add motion to a shadcn/ui card without changing the order of its controls. The example places a gradient around a sign-in form.",
    demo: "shine-border-demo",
    choices: [
      [
        "shine-border",
        "Place a gradient inside a relative card. Clip it to the card corners and leave room around the input focus rings.",
      ],
      [
        "border-beam",
        "Trace a single highlight around a selected panel. Pair it with a visible label so selection remains clear with motion off.",
      ],
      [
        "magic-card",
        "Use a pointer spotlight for optional feedback. Keep the title and action visible to touch and keyboard users.",
      ],
    ],
    related: ["animated-sign-in-card", "connection-status-button"],
  },
  {
    slug: "landing-page-components",
    title: "React landing page components",
    description:
      "Pair a product tour with feature cards and customer reviews. Try a review wall that lets visitors choose a question.",
    demo: "marquee-reviews",
    choices: [
      [
        "hero-video-dialog",
        "Offer a product tour beside the main action. Use a poster that explains the product before playback starts.",
      ],
      [
        "bento-grid",
        "Give each feature a separate tile. Put the main benefit first so it leads the single-column mobile layout.",
      ],
      [
        "marquee",
        "Use logos for recognition or quotes for specific objections. Place the next action outside the moving track.",
      ],
    ],
    related: [
      "responsive-bento-grid",
      "infinite-logo-carousel",
      "testimonial-marquee",
      "3d-marquee",
    ],
  },
  {
    slug: "dashboard-components",
    title: "React dashboard components",
    description:
      "Choose how to display a changing metric, an event feed, or activity by location. Try a transfer route on the payments map.",
    demo: "globe-payments",
    choices: [
      [
        "number-ticker",
        "Keep the unit and time range beside the number. Choose decimal precision before you animate changes.",
      ],
      [
        "animated-list",
        "Use a short feed for recent events. Link to a searchable history so earlier entries remain available.",
      ],
      [
        "globe",
        "Map routes when geography explains a transfer. Include a text summary for readers who need exact amounts.",
      ],
    ],
    related: [
      "payment-routes-globe",
      "animated-routing-diagram",
      "circular-upload-progress",
    ],
  },
]

export const examplePages = [...collections, ...guides]
