import * as React from "react"

import { cn } from "@/lib/utils"

type BadgeProps = React.ComponentProps<"span"> & {
  tone?: "neutral" | "accent" | "success" | "warning" | "error"
  size?: "sm" | "md"
  /** Shown before the words. */
  icon?: React.ReactNode
  /** A small dot before the words, for something that is going on or has a state. */
  dot?: boolean
}

/** One or two words about the thing beside it. It is only read: for something to press, use a Button. */
function Badge({
  tone = "neutral",
  size = "md",
  icon,
  dot,
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      data-slot="badge"
      data-tone={tone}
      className={cn(
        // Its corner follows the rule of the controls: half the height minus 4px
        "mystic-badge inline-flex w-fit shrink-0 items-center font-medium whitespace-nowrap tabular-nums [&_svg]:shrink-0",
        size === "md"
          ? "h-6 gap-1 rounded-lg px-2 text-xs/4 [&_svg:not([class*='size-'])]:size-3.5"
          : "h-5 gap-0.75 rounded-(--mystic-radius-key) px-1.5 text-[0.6875rem]/4 [&_svg:not([class*='size-'])]:size-3",
        (icon || dot) && (size === "md" ? "ps-1.5" : "ps-1.25"),
        className
      )}
      {...props}
    >
      {dot ? (
        <span
          aria-hidden="true"
          className="mx-0.5 size-1.5 shrink-0 rounded-full bg-current"
        />
      ) : (
        icon
      )}
      {children}
    </span>
  )
}

export { Badge, type BadgeProps }
