import nextVitals from "eslint-config-next/core-web-vitals"
import nextTs from "eslint-config-next/typescript"
import { defineConfig, globalIgnores } from "eslint/config"

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    "node_modules/**",
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    ".source/**",
  ]),
  {
    rules: {
      "@next/next/no-duplicate-head": "off",
      "react-hooks/set-state-in-effect": "warn",
    },
  },
  {
    files: ["{app,components,lib}/**/*.{ts,tsx}", "mdx-components.tsx"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["typescript", "typescript/**", "**/scripts/**"],
              message:
                "Keep build tools in scripts. Import generated data or shared helpers instead.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["registry/**/*.tsx"],
    rules: {
      "@next/next/no-img-element": "off",
    },
  },
])

export default eslintConfig
