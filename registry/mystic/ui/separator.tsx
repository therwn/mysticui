import * as React from "react"

import { cn } from "@/lib/utils"

type SeparatorProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** `vertical` stands between things in a row, and is as high as they are. */
  orientation?: "horizontal" | "vertical"
  /** A word or two in the line, such as "or". Only in a horizontal one. */
  children?: React.ReactNode
  /** Where the word stands. */
  align?: "start" | "center"
}

const line = "bg-mystic-ink/10 forced-colors:bg-[CanvasText]"

/** A quiet line between two parts. It brings no space of its own: the gap of the layout does that. */
function Separator({
  orientation = "horizontal",
  align = "center",
  className,
  children,
  ...props
}: SeparatorProps) {
  if (orientation === "vertical")
    return (
      <div
        role="separator"
        aria-orientation="vertical"
        data-slot="separator"
        className={cn("min-h-4 w-px shrink-0 self-stretch", line, className)}
        {...props}
      />
    )
  if (!children)
    return (
      <div
        role="separator"
        data-slot="separator"
        className={cn("h-px w-full shrink-0", line, className)}
        {...props}
      />
    )
  // The words are read, so it is no separator for a screen reader: that would hide them
  return (
    <div
      data-slot="separator"
      className={cn(
        "flex w-full items-center gap-3 text-[0.8125rem]/5 text-mystic-mute",
        className
      )}
      {...props}
    >
      {align === "center" ? <span className={cn("h-px flex-1", line)} /> : null}
      <span className="min-w-0 truncate">{children}</span>
      <span className={cn("h-px flex-1", line)} />
    </div>
  )
}

export { Separator, type SeparatorProps }
