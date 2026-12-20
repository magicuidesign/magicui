import { type ComponentPropsWithoutRef, type ReactNode } from "react"
import { ArrowRightIcon } from "@radix-ui/react-icons"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

interface BentoGridProps extends ComponentPropsWithoutRef<"div"> {
  /** The `BentoCard` elements rendered inside the grid. */
  children: ReactNode
  /** Additional CSS classes for the grid container. */
  className?: string
}

interface BentoCardProps extends ComponentPropsWithoutRef<"div"> {
  /** The heading title of the card. */
  name: string
  /** Additional CSS classes for sizing and placement. */
  className?: string
  /** Background visual rendered behind the card content. */
  background: ReactNode
  /** Icon component rendered above the title. */
  Icon: React.ElementType
  /** Supporting copy displayed below the title. */
  description: string
  /** Destination URL for the call-to-action link. */
  href: string
  /** Label for the call-to-action link. */
  cta: string
}

const BentoGrid = ({ children, className, ...props }: BentoGridProps) => {
  return (
    <div
      className={cn(
        "grid w-full auto-rows-[22rem] grid-cols-3 gap-4",
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

const BentoCard = ({
  name,
  className,
  background,
  Icon,
  description,
  href,
  cta,
  ...props
}: BentoCardProps) => (
  <div
    className={cn(
      "group relative col-span-3 flex flex-col justify-between overflow-hidden rounded-xl",
      // light styles
      "bg-background [box-shadow:0_0_0_1px_rgba(0,0,0,.03),0_2px_4px_rgba(0,0,0,.05),0_12px_24px_rgba(0,0,0,.05)]",
      // dark styles
      "dark:bg-background transform-gpu dark:[box-shadow:0_-20px_80px_-20px_#ffffff1f_inset] dark:[border:1px_solid_rgba(255,255,255,.1)]",
      className
    )}
    {...props}
  >
    <div>{background}</div>
    <div className="p-4">
      <div className="pointer-events-none z-10 flex transform-gpu flex-col gap-1 transition-all duration-300 motion-reduce:transition-none lg:group-focus-within:-translate-y-10 lg:group-hover:-translate-y-10">
        <Icon
          aria-hidden="true"
          className="h-12 w-12 origin-left transform-gpu text-neutral-700 transition-all duration-300 ease-in-out group-focus-within:scale-75 group-hover:scale-75 motion-reduce:transition-none motion-reduce:group-focus-within:scale-100 motion-reduce:group-hover:scale-100"
        />
        <h3 className="text-xl font-semibold text-neutral-700 dark:text-neutral-300">
          {name}
        </h3>
        <p className="max-w-lg text-neutral-400">{description}</p>
      </div>

      <div
        className={cn(
          "pointer-events-none flex w-full translate-y-0 transform-gpu flex-row items-center transition-all duration-300 motion-reduce:transition-none lg:absolute lg:bottom-0 lg:left-0 lg:z-10 lg:translate-y-10 lg:p-4 lg:opacity-0 lg:group-focus-within:translate-y-0 lg:group-focus-within:opacity-100 lg:group-hover:translate-y-0 lg:group-hover:opacity-100"
        )}
      >
        <Button
          variant="link"
          asChild
          size="sm"
          className="pointer-events-auto p-0"
        >
          <a href={href}>
            {cta}
            <ArrowRightIcon
              aria-hidden="true"
              className="ms-2 h-4 w-4 rtl:rotate-180"
            />
          </a>
        </Button>
      </div>
    </div>

    <div className="pointer-events-none absolute inset-0 transform-gpu transition-all duration-300 group-focus-within:bg-black/3 group-hover:bg-black/3 motion-reduce:transition-none group-focus-within:dark:bg-neutral-800/10 group-hover:dark:bg-neutral-800/10" />
  </div>
)

export { BentoCard, BentoGrid }
