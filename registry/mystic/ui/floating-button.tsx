"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/mystic/button"
import { PlusIcon } from "@/components/mystic/icons"
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuLink,
  MenuTrigger,
} from "@/components/mystic/menu"

type FloatingAction = {
  label: string
  /** From `@/components/mystic/icons`. */
  icon?: React.ReactNode
  description?: React.ReactNode
  onSelect?: () => void
  /** Goes to a page instead. */
  href?: string
  disabled?: boolean
}

type FloatingButtonProps = {
  /** What it does, or what it opens: "New". Always its name, and seen beside the icon with `showLabel`. */
  label: string
  showLabel?: boolean
  icon?: React.ReactNode
  /** What it opens into, the most common one last: that is the one closest to the thumb. */
  actions?: readonly FloatingAction[]
  /** With only one thing to do, instead of `actions`. */
  onClick?: () => void
  /** `window` stays in the corner of the window. `container` in that of the nearest box with a position. */
  position?: "window" | "container"
  align?: "start" | "center" | "end"
  /** Applies to the button. */
  className?: string
}

/** The one thing that is done most on a page, always in reach. With more than one, it opens into a list. */
function FloatingButton({
  label,
  showLabel = false,
  icon = <PlusIcon />,
  actions,
  onClick,
  position = "window",
  align = "end",
  className,
}: FloatingButtonProps) {
  const button = (
    <Button
      icon={
        <span
          className={cn(
            "flex",
            actions &&
              "transition-[rotate] [transition-duration:calc(var(--mystic-duration)*var(--mystic-icons,1))] ease-mystic in-data-popup-open:rotate-45 motion-reduce:transition-none"
          )}
        >
          {icon}
        </span>
      }
      aria-label={showLabel ? undefined : label}
      onClick={actions ? undefined : onClick}
      className={cn(
        "pointer-events-auto h-(--mystic-height-control) rounded-(--mystic-radius-control) data-collapsed:w-(--mystic-height-control)",
        className
      )}
    >
      {showLabel ? label : undefined}
    </Button>
  )

  return (
    <div
      data-slot="floating-button"
      className={cn(
        "pointer-events-none inset-x-0 z-30 flex px-5",
        {
          start: "justify-start",
          center: "justify-center",
          end: "justify-end",
        }[align],
        position === "window"
          ? "fixed bottom-[max(1.25rem,env(safe-area-inset-bottom),calc(var(--mystic-below,0px)+0.5rem))]"
          : "absolute bottom-4 px-4"
      )}
    >
      {actions ? (
        <Menu>
          <MenuTrigger render={button} />
          <MenuContent side="top" align={align}>
            {actions.map(({ label, onSelect, href, ...row }) =>
              href ? (
                <MenuLink key={label} href={href} {...row}>
                  {label}
                </MenuLink>
              ) : (
                <MenuItem key={label} onClick={onSelect} {...row}>
                  {label}
                </MenuItem>
              )
            )}
          </MenuContent>
        </Menu>
      ) : (
        button
      )}
    </div>
  )
}

export { FloatingButton, type FloatingAction, type FloatingButtonProps }
