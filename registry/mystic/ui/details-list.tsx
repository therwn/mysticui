import * as React from "react"

import { cn } from "@/lib/utils"
import { CopyButton } from "@/components/mystic/copy-button"

type Detail = {
  /** One to three words. */
  label: string
  /** Text, a Badge, an Avatar with a name, a link. */
  value?: React.ReactNode
  /** Stands before the label. */
  icon?: React.ReactNode
  /** A button that copies this, for a number or an address. */
  copy?: string
}

type DetailsListProps = Omit<React.ComponentProps<"dl">, "children"> & {
  items: readonly Detail[]
  /** `end` for sums that are compared, such as on a receipt. */
  align?: "start" | "end"
  /** Names above the values. By itself this happens where there is little room. */
  stacked?: boolean
  /** In place of a value that is not there. */
  empty?: string
}

/** What is known about one thing. The names stand on the left and end where the longest one ends. */
function DetailsList({
  items,
  align = "start",
  stacked = false,
  empty = "Not set",
  className,
  ...props
}: DetailsListProps) {
  const end = align === "end"
  return (
    <div
      data-slot="details-list"
      className={cn("@container w-full text-start text-sm/5", className)}
    >
      <dl
        className={cn(
          "grid gap-y-3",
          !stacked &&
            (end
              ? "grid-cols-[minmax(0,1fr)_auto] gap-x-6"
              : "@xs:grid-cols-[fit-content(40%)_minmax(0,1fr)] @xs:gap-x-8")
        )}
        {...props}
      >
        {items.map(({ label, value, icon, copy }) => {
          const nothing = value === undefined || value === null || value === ""
          return (
            <div
              key={label}
              className={cn(
                "grid gap-y-1",
                !stacked &&
                  (end
                    ? "col-span-2 grid-cols-subgrid"
                    : "@xs:col-span-2 @xs:grid-cols-subgrid")
              )}
            >
              <dt className="flex min-w-0 items-start gap-3 text-mystic-mute [&_svg]:mt-px [&_svg]:shrink-0">
                {icon}
                <span className="min-w-0 wrap-break-word">{label}</span>
              </dt>
              <dd
                className={cn(
                  "flex min-w-0 items-start gap-1",
                  end && "justify-end text-end tabular-nums"
                )}
              >
                <span
                  className={cn(
                    "min-w-0 wrap-break-word",
                    nothing && "text-mystic-mute"
                  )}
                >
                  {nothing ? empty : value}
                </span>
                {copy ? (
                  <CopyButton
                    text={copy}
                    label={`Copy ${label.toLowerCase()}`}
                    className="-my-1.5"
                  />
                ) : null}
              </dd>
            </div>
          )
        })}
      </dl>
    </div>
  )
}

export { DetailsList, type Detail, type DetailsListProps }
