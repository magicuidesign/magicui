import { defineConfig } from "react-doctor/api"

export default defineConfig({
  scope: "full",
  blocking: "error",
  noScore: true,
  share: false,
  supplyChain: { enabled: false },
  adoptExistingLintConfig: false,
  // Oxlint already runs the rules that React Doctor ports from other linters.
  customRulesOnly: true,
  rules: {
    // Flags cleanups written as `if (observer) observer.disconnect()`, a shape
    // that most registry components use, so it stays advisory.
    "react-doctor/effect-needs-cleanup": "warn",
    // Fallow owns duplication and complexity.
    "react-doctor/duplicate-jsx-subtree": "off",
    "react-doctor/no-giant-component": "off",
    "react-doctor/no-high-complexity-react-function": "off",
    // Index keys are correct for the fixed lists in the components, and the
    // scripts await in loops on purpose.
    "react-doctor/no-array-index-as-key": "off",
    "react-doctor/async-await-in-loop": "off",
    // Oxlint has this check as nextjs/next-script-for-ga.
    "react-doctor/nextjs-no-google-analytics-script": "off",
    // Copied components must work without a LazyMotion provider.
    "react-doctor/use-lazy-motion": "off",
  },
  ignore: {
    overrides: [
      {
        // `left` and `top` only place each sparkle. They never animate.
        files: ["registry/magicui/sparkles-text.tsx"],
        rules: ["react-doctor/no-layout-property-animation"],
      },
      {
        // The height animates once, when a visitor clicks "Show more".
        files: ["components/sections/testimonials-more.tsx"],
        rules: ["react-doctor/no-layout-property-animation"],
      },
    ],
  },
})
