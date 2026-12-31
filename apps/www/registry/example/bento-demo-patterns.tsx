import { Grid2X2Icon, GripIcon, HexagonIcon } from "lucide-react"

import { BentoCard, BentoGrid } from "@/registry/magicui/bento-grid"
import { DotPattern } from "@/registry/magicui/dot-pattern"
import { GridPattern } from "@/registry/magicui/grid-pattern"
import { HexagonPattern } from "@/registry/magicui/hexagon-pattern"

const patterns = [
  {
    name: "Grid Pattern",
    Icon: Grid2X2Icon,
    description: "Highlight individual cells by column and row.",
    href: "https://magicui.design/docs/components/grid-pattern",
    cta: "View grid docs",
    className: "col-span-full",
    background: (
      <GridPattern
        width={32}
        height={32}
        squares={[
          [1, 1],
          [3, 2],
          [4, 1],
          [7, 0],
          [8, 2],
          [11, 1],
          [12, 2],
          [14, 0],
          [16, 1],
          [19, 2],
          [21, 0],
          [22, 1],
          [25, 1],
        ]}
        className="fill-sky-500/25 stroke-sky-500/30"
      />
    ),
  },
  {
    name: "Dot Pattern",
    Icon: GripIcon,
    description: "Set the dot radius and spacing.",
    href: "https://magicui.design/docs/components/dot-pattern",
    cta: "View dot docs",
    className: "col-span-1",
    background: (
      <DotPattern cx={8} cy={8} cr={2} className="text-violet-500/70" />
    ),
  },
  {
    name: "Hexagon Pattern",
    Icon: HexagonIcon,
    description: "Change the tile size and orientation.",
    href: "https://magicui.design/docs/components/hexagon-pattern",
    cta: "View hexagon docs",
    className: "col-span-1",
    background: (
      <HexagonPattern
        radius={22}
        hexagons={[
          [1, 1],
          [3, 0],
          [4, 1],
          [6, 2],
          [8, 0],
          [10, 1],
        ]}
        className="fill-amber-500/25 stroke-amber-500/40"
      />
    ),
  },
]

export default function BentoDemoPatterns() {
  return (
    <div className="@container w-full max-w-4xl">
      <BentoGrid className="dark:[&_.lucide]:text-foreground [&_p]:text-muted-foreground auto-rows-auto grid-cols-1 @lg:grid-cols-2">
        {patterns.map(({ background, ...pattern }) => (
          <BentoCard
            key={pattern.name}
            {...pattern}
            background={
              <div
                aria-hidden="true"
                className="pointer-events-none relative h-32 mask-b-from-40%"
              >
                {background}
              </div>
            }
          />
        ))}
      </BentoGrid>
    </div>
  )
}
