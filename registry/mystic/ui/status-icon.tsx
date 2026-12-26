import * as React from "react"

import { cn } from "@/lib/utils"

type StatusIconProps = Omit<React.ComponentProps<"span">, "children"> & {
  status: "loading" | "success" | "error"
  /** The ring fills to --mystic-reach, from 0 to 1, instead of running round. */
  measured?: boolean
}

const drawing = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const

const mark =
  "opacity-0 [stroke-dasharray:1] [stroke-dashoffset:1] [transition:stroke-dashoffset_calc(.38s*var(--mystic-icons,1))_calc(.16s*var(--mystic-icons,1))_ease-out,opacity_.05s_calc(.16s*var(--mystic-icons,1))] motion-reduce:transition-none"

/**
 * One icon for a whole task. An arc runs round in the ring while loading, or fills it as far as the
 * task is. Then the ring closes, and a check or an exclamation mark is drawn inside it.
 */
function StatusIcon({
  status,
  measured,
  className,
  ...props
}: StatusIconProps) {
  return (
    <span
      data-slot="status-icon"
      data-status={status}
      aria-hidden="true"
      className={cn(
        "group/status relative block size-4.5 shrink-0 data-[status=error]:text-mystic-error data-[status=success]:text-mystic-success",
        className
      )}
      {...props}
    >
      {/* A drawing of its own, so it can turn as one layer and goes on turning while the page is busy */}
      <svg
        {...drawing}
        data-measured={measured ? "" : undefined}
        className="mystic-ring-turning absolute inset-0 size-full overflow-visible"
      >
        <circle
          cx="12"
          cy="12"
          r="9.5"
          pathLength={1}
          className="mystic-ring-drawn"
        />
      </svg>
      <svg {...drawing} className="absolute inset-0 size-full overflow-visible">
        <circle cx="12" cy="12" r="9.5" className="opacity-14" />
        <path
          d="m7.8 12.4 2.9 2.9 5.6-6"
          pathLength={1}
          className={cn(
            mark,
            "group-data-[status=success]/status:opacity-100 group-data-[status=success]/status:[stroke-dashoffset:0]"
          )}
        />
        <path
          d="M12 7.4v5.4M12 16.5v.1"
          pathLength={1}
          className={cn(
            mark,
            "group-data-[status=error]/status:opacity-100 group-data-[status=error]/status:[stroke-dashoffset:0]"
          )}
        />
      </svg>
    </span>
  )
}

export { StatusIcon, type StatusIconProps }
