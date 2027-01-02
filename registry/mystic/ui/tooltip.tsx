"use client"

import * as React from "react"
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"
import { keepSpeed } from "@/lib/mystic-motion"

import { usePlace } from "@/components/mystic/popup"

type Tip = {
  content: React.ReactNode
  shortcut?: string
  side: "top" | "bottom" | "left" | "right"
  away: number
}

type Handle = ReturnType<typeof TooltipPrimitive.createHandle<Tip>>

const GroupContext = React.createContext<Handle | null>(null)

type TooltipProps = {
  /** A few words: what the button does, or its full name. */
  content: React.ReactNode
  /** The keys that do the same. Reacting to them is up to you. */
  shortcut?: string
  side?: Tip["side"]
  /** Keeps it this much further away, when the button lies inside a bar that it should clear. */
  away?: number
  /** How long the pointer has to rest on it, in milliseconds. */
  delay?: number
  /** Never opens, for example while the label is in view anyway. */
  disabled?: boolean
  /** One element that takes focus, usually a Button. */
  children: React.ReactElement
}

/** Explains the button inside it, on hover and on keyboard focus. */
function Tooltip({
  content,
  shortcut,
  side = "top",
  away = 0,
  delay,
  disabled,
  children,
}: TooltipProps) {
  const group = React.useContext(GroupContext)
  const [own] = React.useState(() => TooltipPrimitive.createHandle<Tip>())
  const tip = React.useMemo(
    () => ({ content, shortcut, side, away }),
    [content, shortcut, side, away]
  )

  return (
    <>
      <TooltipPrimitive.Trigger
        handle={group ?? own}
        payload={tip}
        delay={delay}
        disabled={disabled}
        render={children}
      />
      {group ? null : <Bubble handle={own} />}
    </>
  )
}

/** Tooltips side by side share one bubble. It slides from button to button and changes its size. */
function TooltipGroup({ children }: { children: React.ReactNode }) {
  const [handle] = React.useState(() => TooltipPrimitive.createHandle<Tip>())
  return (
    <GroupContext value={handle}>
      {children}
      <Bubble handle={handle} />
    </GroupContext>
  )
}

function Bubble({ handle }: { handle: Handle }) {
  React.useEffect(keepSpeed, [])
  const [open, setOpen] = React.useState(false)
  const [trigger, setTrigger] = React.useState<Element | null>(null)
  const place = usePlace(open, trigger)

  return (
    <TooltipPrimitive.Root
      handle={handle}
      onOpenChange={(next, details) => {
        setOpen(next)
        if (next) setTrigger(details.trigger ?? null)
      }}
    >
      {({ payload }) => (
        <TooltipPrimitive.Portal
          data-surface={place.surface}
          data-density={place.density}
          data-icons={place.icons}
          className={place.theme}
        >
          <TooltipPrimitive.Positioner
            side={payload?.side}
            sideOffset={place.gap + (payload?.away ?? 0)}
            collisionPadding={8}
            className="z-50 h-(--positioner-height) w-(--positioner-width) max-w-(--available-width) [transition:top_var(--mystic-duration)_var(--mystic-ease),left_var(--mystic-duration)_var(--mystic-ease),right_var(--mystic-duration)_var(--mystic-ease),bottom_var(--mystic-duration)_var(--mystic-ease),transform_var(--mystic-duration)_var(--mystic-ease)] data-instant:transition-none motion-reduce:transition-none"
          >
            <TooltipPrimitive.Popup
              data-slot="tooltip"
              className="mystic-tip h-(--popup-height,auto) w-(--popup-width,auto) max-w-64 origin-(--transform-origin) rounded-[0.625rem] text-xs/5 font-medium [transition:width_var(--mystic-duration)_var(--mystic-ease),height_var(--mystic-duration)_var(--mystic-ease),scale_var(--mystic-duration)_var(--mystic-ease),opacity_.15s_ease] data-ending-style:scale-95 data-ending-style:opacity-0 data-ending-style:duration-150 data-starting-style:scale-80 data-starting-style:opacity-0 motion-reduce:transition-none"
            >
              <TooltipPrimitive.Viewport className="relative size-full overflow-clip rounded-[inherit] px-2.5 py-1 [&>[data-current]]:transition-opacity [&>[data-current]]:duration-200 [&>[data-current][data-starting-style]]:opacity-0 [&>[data-previous]]:transition-opacity [&>[data-previous]]:duration-120 [&>[data-previous][data-ending-style]]:opacity-0">
                <span className="flex items-baseline gap-2">
                  <span className="text-pretty wrap-anywhere">
                    {payload?.content}
                  </span>
                  {payload?.shortcut ? (
                    <kbd className="font-sans whitespace-nowrap opacity-60">
                      {payload.shortcut}
                    </kbd>
                  ) : null}
                </span>
              </TooltipPrimitive.Viewport>
            </TooltipPrimitive.Popup>
          </TooltipPrimitive.Positioner>
        </TooltipPrimitive.Portal>
      )}
    </TooltipPrimitive.Root>
  )
}

export { Tooltip, TooltipGroup, type TooltipProps }
