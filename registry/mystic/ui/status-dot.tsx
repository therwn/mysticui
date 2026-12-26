import * as React from "react"

import { cn } from "@/lib/utils"
import { PresenceMark } from "@/components/mystic/marks"

type Presence = "online" | "away" | "busy" | "offline"

type StatusDotProps = Omit<React.ComponentProps<"span">, "children"> & {
  status: Presence
  /** What it says, for screen readers and with `showLabel`. */
  label?: string
  showLabel?: boolean
  /** An Avatar. The dot then sits at its lower corner, in a gap that is cut out of it. */
  children?: React.ReactNode
}

const names: Record<Presence, string> = {
  online: "Online",
  away: "Away",
  busy: "Busy",
  offline: "Offline",
}

const colors: Record<Presence, string> = {
  online: "text-mystic-success",
  away: "text-mystic-warning",
  busy: "text-mystic-error",
  offline: "text-mystic-mute",
}

/** Whether somebody is there. Each state has a form of its own, so nobody has to tell it by the color. */
function StatusDot({
  status,
  label = names[status],
  showLabel = false,
  className,
  children,
  ...props
}: StatusDotProps) {
  const dot = (
    <PresenceMark
      presence={status}
      className={cn("transition-colors duration-300", colors[status])}
    />
  )
  if (children)
    return (
      <span
        data-slot="status-dot"
        className={cn(
          "relative inline-flex shrink-0 align-middle [--dot:.5rem] [--gap:calc(var(--dot)/2+2px)] has-[>span>.size-10]:[--dot:.625rem] has-[>span>.size-14]:[--dot:.8125rem]",
          className
        )}
        {...props}
      >
        <span className="flex [mask-image:radial-gradient(circle_at_var(--spot),transparent_var(--gap),#000_calc(var(--gap)+.5px))] [--spot:87%_87%] rtl:[--spot:13%_87%]">
          {children}
        </span>
        <span
          role="img"
          aria-label={label}
          className="absolute end-[13%] bottom-[13%] size-(--dot) translate-x-1/2 translate-y-1/2 rtl:-translate-x-1/2"
        >
          {dot}
        </span>
      </span>
    )
  if (!showLabel)
    return (
      <span
        data-slot="status-dot"
        role="img"
        aria-label={label}
        className={cn("inline-flex size-2.5 shrink-0 align-middle", className)}
        {...props}
      >
        {dot}
      </span>
    )
  return (
    <span
      data-slot="status-dot"
      className={cn(
        "inline-flex items-center gap-2 text-sm/5 text-mystic-ink",
        className
      )}
      {...props}
    >
      <span className="flex size-2.5 shrink-0">{dot}</span>
      <span key={status} className="mystic-swap-in">
        {label}
      </span>
    </span>
  )
}

export { StatusDot, type Presence, type StatusDotProps }
