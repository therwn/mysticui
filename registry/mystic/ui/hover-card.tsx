"use client"

import * as React from "react"
import { PreviewCard as PreviewCardPrimitive } from "@base-ui/react/preview-card"

import { cn } from "@/lib/utils"
import { keepSpeed } from "@/lib/mystic-motion"
import { GrowingSheet, usePlace } from "@/components/mystic/popup"

type Preview = {
  content: React.ReactNode
  side: "top" | "bottom" | "left" | "right"
  align: "start" | "center" | "end"
  className?: string
}

type Handle = ReturnType<typeof PreviewCardPrimitive.createHandle<Preview>>

const GroupContext = React.createContext<Handle | null>(null)

type HoverCardProps = {
  /** What the card shows. It is only on the page while the card is open. */
  content: React.ReactNode
  side?: Preview["side"]
  /** Which edge of the link it lines up with. */
  align?: Preview["align"]
  /** How long the pointer has to rest on the link, in milliseconds. */
  delay?: number
  /** How long the card waits after the pointer has left, in milliseconds. */
  closeDelay?: number
  /** Applies to the card, for example its width. */
  className?: string
  /** One link. It has to work without the card, because a finger cannot hover. */
  children: React.ReactElement
}

/** Shows who or what is behind a link before anyone goes there. It unfolds from the words of the link. */
function HoverCard({
  content,
  side = "bottom",
  align = "start",
  delay = 500,
  closeDelay = 250,
  className,
  children,
}: HoverCardProps) {
  const group = React.useContext(GroupContext)
  const [own] = React.useState(() =>
    PreviewCardPrimitive.createHandle<Preview>()
  )
  const preview = React.useMemo(
    () => ({ content, side, align, className }),
    [content, side, align, className]
  )

  return (
    <>
      <PreviewCardPrimitive.Trigger
        handle={group ?? own}
        payload={preview}
        delay={delay}
        closeDelay={closeDelay}
        render={children}
      />
      {group ? null : <Sheet handle={own} />}
    </>
  )
}

/** Links side by side share one card. It goes on from link to link and changes what it shows. */
function HoverCardGroup({ children }: { children: React.ReactNode }) {
  const [handle] = React.useState(() =>
    PreviewCardPrimitive.createHandle<Preview>()
  )
  return (
    <GroupContext value={handle}>
      {children}
      <Sheet handle={handle} />
    </GroupContext>
  )
}

function Sheet({ handle }: { handle: Handle }) {
  React.useEffect(keepSpeed, [])
  const [open, setOpen] = React.useState(false)
  const [trigger, setTrigger] = React.useState<HTMLElement | null>(null)
  const place = usePlace(open, trigger)

  return (
    <PreviewCardPrimitive.Root
      handle={handle}
      onOpenChange={(next, details) => {
        setOpen(next)
        if (next) setTrigger((details.trigger as HTMLElement) ?? null)
      }}
    >
      {({ payload }) => (
        <PreviewCardPrimitive.Portal
          data-surface={place.surface}
          data-density={place.density}
          data-icons={place.icons}
          // Above a dialog too, and from the top of the page, as in Menu
          className={cn("absolute inset-x-0 top-0 z-50", place.theme)}
        >
          <PreviewCardPrimitive.Positioner
            side={payload?.side}
            align={payload?.align}
            sideOffset={place.gap}
            collisionPadding={8}
            className="z-50 h-(--positioner-height) w-(--positioner-width) max-w-[calc(100vw-1rem)] outline-none [transition:top_var(--mystic-duration)_var(--mystic-ease),left_var(--mystic-duration)_var(--mystic-ease),right_var(--mystic-duration)_var(--mystic-ease),bottom_var(--mystic-duration)_var(--mystic-ease),transform_var(--mystic-duration)_var(--mystic-ease)] data-instant:transition-none motion-reduce:transition-none"
          >
            <PreviewCardPrimitive.Popup
              data-slot="hover-card"
              className={cn(
                "relative h-(--popup-height,auto) w-(--popup-width,18rem) max-w-[calc(100vw-1rem)] text-start text-sm/5 text-mystic-ink outline-none [transition:width_var(--mystic-duration)_var(--mystic-ease),height_var(--mystic-duration)_var(--mystic-ease)] data-ending-style:pointer-events-none motion-reduce:transition-none"
              )}
            >
              <GrowingSheet
                open={open}
                trigger={trigger}
                className="rounded-(--mystic-radius-card)"
              >
                <PreviewCardPrimitive.Viewport className="relative overflow-clip [&>[data-current]]:transition-opacity [&>[data-current]]:duration-250 [&>[data-current][data-starting-style]]:opacity-0 [&>[data-previous]]:transition-opacity [&>[data-previous]]:duration-150 [&>[data-previous][data-ending-style]]:opacity-0">
                  <div
                    data-slot="hover-card-content"
                    className={cn(
                      "w-72 max-w-[calc(100vw-1rem)] p-(--mystic-pad)",
                      payload?.className
                    )}
                  >
                    {payload?.content}
                  </div>
                </PreviewCardPrimitive.Viewport>
              </GrowingSheet>
            </PreviewCardPrimitive.Popup>
          </PreviewCardPrimitive.Positioner>
        </PreviewCardPrimitive.Portal>
      )}
    </PreviewCardPrimitive.Root>
  )
}

export { HoverCard, HoverCardGroup, type HoverCardProps }
