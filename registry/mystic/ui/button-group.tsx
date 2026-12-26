import * as React from "react"

import { cn } from "@/lib/utils"

type ButtonGroupProps = Omit<React.ComponentProps<"div">, "role"> & {
  /** What the buttons are for, such as "Change the zoom". Read out, not shown. */
  label: string
  /** Below each other instead of side by side. */
  vertical?: boolean
  /** Fills its container and shares the width evenly. */
  fullWidth?: boolean
}

/** Buttons that belong together stand on one tray. Only the outer corners stay round. */
function ButtonGroup({
  label,
  vertical,
  fullWidth,
  className,
  children,
  ...props
}: ButtonGroupProps) {
  return (
    <div
      role="group"
      aria-label={label}
      data-slot="button-group"
      className={cn(
        // One tray for all of them, so between them there is no second line
        "inline-flex max-w-full rounded-(--mystic-radius-button) bg-(--mystic-tray) text-start shadow-[0_0_0_var(--mystic-tray-gap)_var(--mystic-tray),0_0_0_calc(var(--mystic-tray-gap)+1px)_var(--mystic-tray-line)] has-[>*>[data-size=sm]]:rounded-(--mystic-radius-small)",
        fullWidth && "flex w-full",
        className
      )}
      {...props}
    >
      <div
        className={cn(
          // One that is in focus lies over the others with its ring
          "mystic-inlay flex min-w-0 flex-1 gap-0.5 [&>[data-slot=button]:focus-visible]:z-1",
          vertical
            ? "flex-col *:data-[slot=button]:justify-start [&>[data-slot=button]:has(~[data-slot=button])]:rounded-b-(--mystic-radius-key) [&>[data-slot=button]~[data-slot=button]]:rounded-t-(--mystic-radius-key)"
            : "items-center [&>[data-slot=button]:has(~[data-slot=button])]:rounded-e-(--mystic-radius-key) [&>[data-slot=button]~[data-slot=button]]:rounded-s-(--mystic-radius-key)",
          fullWidth && "*:data-[slot=button]:flex-1"
        )}
      >
        {children}
      </div>
    </div>
  )
}

export { ButtonGroup, type ButtonGroupProps }
