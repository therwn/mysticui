import * as React from "react"

import { cn } from "@/lib/utils"
import { StatusIcon } from "@/components/mystic/status-icon"

type SpinnerProps = Omit<React.ComponentProps<"span">, "children"> & {
  /** What is awaited. Read out, and seen beside the sign with `showLabel`. */
  label?: string
  showLabel?: boolean
  /** An arc that runs round, or three stones that go over each other. */
  shape?: "ring" | "stones"
  /** 16, 20 or 28px. */
  size?: "sm" | "md" | "lg"
  /** Milliseconds before it shows up. A wait that is over sooner is not worth a sign. */
  delay?: number
}

const boxes = { sm: "size-4", md: "size-5", lg: "size-7" }

/**
 * A small wait that has no place of its own. It only turns and shifts, which the browser does beside the page, so it
 * goes on evenly while the page is busy.
 */
function Spinner({
  label = "Loading",
  showLabel = false,
  shape = "ring",
  size = "md",
  delay = 0,
  className,
  style,
  ...props
}: SpinnerProps) {
  return (
    <span
      data-slot="spinner"
      role="status"
      className={cn(
        "inline-flex items-center gap-3 align-middle text-sm/5 text-mystic-mute",
        delay > 0 && "mystic-late",
        className
      )}
      style={{ ...style, "--late": `${delay}ms` } as React.CSSProperties}
      {...props}
    >
      <span
        aria-hidden="true"
        className={cn("relative block shrink-0 text-mystic-ink", boxes[size])}
      >
        {shape === "ring" ? (
          <StatusIcon status="loading" className="size-full" />
        ) : (
          [0, 1, 2].map((stone) => (
            <span
              key={stone}
              className="mystic-relay"
              style={{ "--turn": stone } as React.CSSProperties}
            />
          ))
        )}
      </span>
      <span className={showLabel ? undefined : "sr-only"}>{label}</span>
    </span>
  )
}

export { Spinner, type SpinnerProps }
