import { z } from "zod"

import { capturePostHogEvent } from "@/lib/posthog"

const eventSchema = z.object({
  name: z.enum([
    "copy_npm_command",
    "copy_usage_code",
    "copy_source_code",
    "set_layout",
    "template_codeforge_clicked",
    "template_agent_clicked",
    "template_devtool_clicked",
    "template_mobile_clicked",
    "template_saas_clicked",
    "template_startup_clicked",
    "template_portfolio_clicked",
    "template_changelog_clicked",
    "template_blog_clicked",

    "sidebar_cta_clicked",
    "header_cta_clicked",
    "banner_cta_clicked",

    "command_menu_searched",
    "command_menu_selected",
  ]),
  properties: z
    .record(
      z.string(),
      z.union([z.string(), z.number(), z.boolean(), z.null()])
    )
    .optional(),
})

const maxSearchQueryLength = 100
const whitespace = /\s+/g

export type Event = z.infer<typeof eventSchema>

export function trackEvent(input: Event): void {
  const event = eventSchema.parse(input)
  if (event) {
    capturePostHogEvent(event.name, event.properties)
  }
}

/** Makes search text comparable across people: one case, one spacing. */
export function normalizeSearchQuery(search: string): string {
  return search
    .trim()
    .toLowerCase()
    .replace(whitespace, " ")
    .slice(0, maxSearchQueryLength)
}
