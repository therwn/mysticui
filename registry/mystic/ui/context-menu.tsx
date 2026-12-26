"use client"

import * as React from "react"
import { ContextMenu as ContextMenuPrimitive } from "@base-ui/react/context-menu"

import { cn } from "@/lib/utils"
import {
  MenuContext,
  MenuSheet,
  type MenuContentProps,
} from "@/components/mystic/menu"
import { useJoinedRef, usePlace } from "@/components/mystic/popup"

type ContextMenuProps = {
  onOpenChange?: (open: boolean) => void
  /** Leaves the right click to the browser. */
  disabled?: boolean
  children?: React.ReactNode
}

/** The menu of a right click, or of a long press on touch. Its rows are those of Menu. */
function ContextMenu({ onOpenChange, disabled, children }: ContextMenuProps) {
  const [open, setOpen] = React.useState(false)
  const [trigger, setTrigger] = React.useState<HTMLElement | null>(null)
  const [highlighted, setHighlighted] = React.useState<HTMLElement>()
  const context = React.useMemo(
    () => ({ open, trigger, setTrigger, highlighted }),
    [open, trigger, highlighted]
  )

  return (
    <ContextMenuPrimitive.Root
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        onOpenChange?.(next)
      }}
      onItemHighlighted={setHighlighted}
      disabled={disabled}
    >
      <MenuContext value={context}>{children}</MenuContext>
    </ContextMenuPrimitive.Root>
  )
}

type ContextMenuTriggerProps = Omit<
  ContextMenuPrimitive.Trigger.Props,
  "className"
> & { ref?: React.Ref<HTMLElement>; className?: string }

/** The area that is pressed. A div, or whatever you pass as `render`. While the menu is open, it has data-popup-open. */
function ContextMenuTrigger({
  ref,
  id,
  className,
  ...props
}: ContextMenuTriggerProps) {
  const { setTrigger } = React.useContext(MenuContext)
  const joined = useJoinedRef(setTrigger, ref)
  const ownId = React.useId()

  return (
    <ContextMenuPrimitive.Trigger
      data-slot="context-menu-trigger"
      id={id ?? ownId}
      // A long press opens the menu, and should not select the words under the finger
      className={cn("pointer-coarse:select-none", className)}
      {...props}
      ref={joined}
    />
  )
}

type ContextMenuContentProps = Omit<
  MenuContentProps,
  "side" | "align" | "aria-label"
> & {
  /** Names the menu for screen readers, such as "Actions for logo.svg". */
  "aria-label": string
}

/** Unfolds from the point that was pressed, into whichever corner has room. */
function ContextMenuContent({ className, ...props }: ContextMenuContentProps) {
  const { open, trigger } = React.useContext(MenuContext)

  return (
    <MenuSheet
      atPoint
      place={usePlace(open, trigger)}
      side="bottom"
      align="start"
      // What is opened from here finds its way back to the area
      data-owner={trigger?.id}
      className={cn("origin-(--transform-origin)", className)}
      {...props}
    />
  )
}

export {
  ContextMenu,
  ContextMenuContent,
  ContextMenuTrigger,
  type ContextMenuContentProps,
  type ContextMenuProps,
  type ContextMenuTriggerProps,
}
