"use client"

import Link from "next/link"
import { toast } from "sonner"

import { siteConfig } from "@/config/site"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"
import { Icons } from "@/components/icons"

async function copyLogo(
  path: string,
  write: (logo: Response) => Promise<void>
) {
  try {
    const logo = await fetch(path)
    if (!logo.ok) throw new Error(`${path} returned ${logo.status}`)
    await write(logo)
  } catch {
    toast.error("Could not copy to the clipboard.")
    return
  }
  toast.success("Logo copied to clipboard")
}

export function LogoButton() {
  function copyLogoAsSVG(path: string) {
    void copyLogo(path, async (logo) =>
      navigator.clipboard.writeText(await logo.text())
    )
  }

  function copyLogoAsPNG(path: string) {
    void copyLogo(path, async (logo) =>
      navigator.clipboard.write([
        new ClipboardItem({ "image/png": await logo.blob() }),
      ])
    )
  }
  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        <Link
          href="/"
          className="relative flex items-center space-x-2 sm:mr-6"
          aria-label="Home"
        >
          <Icons.logo className="size-6" />
          <span className="hidden font-bold md:inline-block">
            {siteConfig.name}
          </span>
        </Link>
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem
          className="flex items-center gap-2"
          onClick={() => copyLogoAsSVG("/icon.svg")}
        >
          <Icons.logo className="size-4" />
          <span>Copy Logo as SVG</span>
        </ContextMenuItem>
        <ContextMenuItem
          className="flex items-center gap-2"
          onClick={() => copyLogoAsPNG("/icon.png")}
        >
          <Icons.logo className="size-4" />
          <span>Copy Logo as PNG</span>
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  )
}
