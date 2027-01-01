"use client"

import * as React from "react"
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"

import { cn } from "@/lib/utils"
import { Button, ButtonRow } from "@/components/mystic/button"
import { ScrollBar } from "@/components/mystic/list"
import { GrowingSheet, useJoinedRef, usePlace } from "@/components/mystic/popup"

type PopoverState = {
  open: boolean
  trigger: HTMLElement | null
  setTrigger: (trigger: HTMLElement | null) => void
}

const PopoverContext = React.createContext<PopoverState>({
  open: false,
  trigger: null,
  setTrigger: () => {},
})

type PopoverProps = {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children?: React.ReactNode
}

function Popover({
  open: ownOpen,
  defaultOpen = false,
  onOpenChange,
  children,
}: PopoverProps) {
  const [inner, setInner] = React.useState(defaultOpen)
  const [trigger, setTrigger] = React.useState<HTMLElement | null>(null)
  const open = ownOpen ?? inner
  const context = React.useMemo(
    () => ({ open, trigger, setTrigger }),
    [open, trigger]
  )

  return (
    <PopoverPrimitive.Root
      open={open}
      onOpenChange={(next) => {
        setInner(next)
        onOpenChange?.(next)
      }}
    >
      <PopoverContext value={context}>{children}</PopoverContext>
    </PopoverPrimitive.Root>
  )
}

/** A secondary Button, or whatever you pass as `render`. */
function PopoverTrigger({
  render = <Button variant="secondary" />,
  ref,
  ...props
}: PopoverPrimitive.Trigger.Props & { ref?: React.Ref<HTMLElement> }) {
  const { setTrigger } = React.useContext(PopoverContext)
  const joined = useJoinedRef(setTrigger, ref)
  return <PopoverPrimitive.Trigger render={render} {...props} ref={joined} />
}

/** Closes the popover. A secondary Button, or whatever you pass as `render`. */
function PopoverClose({
  render = <Button variant="secondary" />,
  ...props
}: PopoverPrimitive.Close.Props) {
  return <PopoverPrimitive.Close render={render} {...props} />
}

type PopoverContentProps = Omit<
  PopoverPrimitive.Popup.Props,
  "title" | "className" | "render"
> & {
  /** Screen readers announce it. Without one, pass `aria-label`. */
  title?: React.ReactNode
  description?: React.ReactNode
  side?: "top" | "bottom" | "left" | "right"
  /** Which edge of the button it lines up with. */
  align?: "start" | "center" | "end"
  /** Applies to the whole popover, for example its width. */
  className?: string
}

function PopoverContent({
  title,
  description,
  side = "bottom",
  align = "start",
  className,
  children,
  ...props
}: PopoverContentProps) {
  const { open, trigger } = React.useContext(PopoverContext)
  const place = usePlace(open, trigger)

  return (
    <PopoverPrimitive.Portal
      data-surface={place.surface}
      data-density={place.density}
      data-icons={place.icons}
      // Above a dialog too, and from the top of the page, as in Menu
      className={cn("absolute inset-x-0 top-0 z-50", place.theme)}
    >
      <PopoverPrimitive.Positioner
        side={side}
        align={align}
        sideOffset={place.gap}
        collisionPadding={8}
        className="z-50 outline-none"
      >
        <PopoverPrimitive.Popup
          data-slot="popover"
          className={cn(
            "relative w-72 max-w-(--available-width) text-start text-sm/5 text-mystic-ink outline-none data-ending-style:pointer-events-none",
            className
          )}
          {...props}
        >
          <GrowingSheet
            open={open}
            trigger={trigger}
            className="rounded-(--mystic-radius-card)"
          >
            <div className="relative">
              <div
                data-slot="popover-content"
                className="max-h-(--available-height) overflow-y-auto overscroll-contain mystic-inset rounded-(--mystic-radius-card) p-(--mystic-inset) [--mystic-inset-fields:var(--mystic-pad)] [scrollbar-width:none]"
              >
                {title || description ? (
                  <div className="px-(--mystic-indent) pt-(--mystic-indent-row) last:pb-(--mystic-indent-row)">
                    {title ? (
                      <PopoverPrimitive.Title
                        render={<p />}
                        className="font-semibold wrap-anywhere"
                      >
                        {title}
                      </PopoverPrimitive.Title>
                    ) : null}
                    {description ? (
                      <PopoverPrimitive.Description
                        // Not always a sentence, so not always a paragraph
                        render={<div />}
                        className="text-[0.8125rem]/5 text-pretty wrap-anywhere text-mystic-mute not-first:mt-1"
                      >
                        {description}
                      </PopoverPrimitive.Description>
                    ) : null}
                  </div>
                ) : null}
                {children}
              </div>
              <ScrollBar />
            </div>
          </GrowingSheet>
        </PopoverPrimitive.Popup>
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  )
}

/** Fields between the text and the buttons. */
function PopoverBody({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="popover-body"
      className={cn(
        "grid gap-(--mystic-gap) not-first:pt-(--mystic-pad)",
        className
      )}
      {...props}
    />
  )
}

/** The buttons at the bottom. They share the width, and keep it while one of them is loading. */
function PopoverActions({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="popover-actions"
      className={cn(
        "mystic-inlay mt-(--mystic-pad) grid grid-cols-[repeat(auto-fit,minmax(min(100%,7rem),1fr))] gap-2",
        className
      )}
      {...props}
    >
      <ButtonRow value={true}>{children}</ButtonRow>
    </div>
  )
}

export {
  Popover,
  PopoverActions,
  PopoverBody,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
  type PopoverContentProps,
  type PopoverProps,
}
