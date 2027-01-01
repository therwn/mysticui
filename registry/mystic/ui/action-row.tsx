"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { prefersReducedMotion, shake } from "@/lib/mystic-motion"
import { ButtonRow } from "@/components/mystic/button"

/* The buttons at the bottom of a Dialog or a Drawer. Not used on its own. */

type ActionRowProps = React.ComponentProps<"div"> & {
  /** What went wrong and what to do now. Opens above the buttons and shakes what they belong to. */
  error?: React.ReactNode
  /** Selects what shakes, somewhere around the buttons. */
  shakes: string
}

/** The buttons at the bottom. They share the width, and keep it while one of them is loading. */
function ActionRow({
  error,
  shakes,
  "data-slot": slot,
  className,
  children,
  ...props
}: ActionRowProps & { "data-slot"?: string }) {
  const element = React.useRef<HTMLDivElement>(null)
  const failed = Boolean(error)
  // Keeps the last words while it closes
  const [last, setLast] = React.useState(error)
  if (failed && error !== last) setLast(error)

  React.useEffect(() => {
    const content = element.current?.closest(shakes)
    if (failed && content && !prefersReducedMotion()) shake(content)
  }, [failed, shakes])

  return (
    <div ref={element} data-slot={slot} className="mystic-inlay">
      <div
        className={cn(
          "grid grid-rows-[0fr] opacity-0 [transition:grid-template-rows_var(--mystic-duration)_var(--mystic-ease),opacity_.25s] motion-reduce:transition-none",
          failed && "grid-rows-[1fr] opacity-100"
        )}
      >
        <div role="alert" className="min-h-0 overflow-clip">
          {failed ? (
            <p className="px-(--mystic-indent) pt-(--mystic-pad-small) text-[0.8125rem]/5 text-pretty wrap-anywhere text-mystic-error">
              {error}
            </p>
          ) : (
            <p
              aria-hidden="true"
              className="px-(--mystic-indent) pt-(--mystic-pad-small) text-[0.8125rem]/5 text-pretty wrap-anywhere text-mystic-error"
            >
              {last}
            </p>
          )}
        </div>
      </div>
      <div
        className={cn(
          // Side by side while every button has room for its label, below each other when not
          "mt-[calc(1.5rem+var(--mystic-step))] grid grid-cols-[repeat(auto-fit,minmax(min(100%,9rem),1fr))] gap-2",
          className
        )}
        {...props}
      >
        <ButtonRow value={true}>{children}</ButtonRow>
      </div>
    </div>
  )
}

export { ActionRow, type ActionRowProps }
