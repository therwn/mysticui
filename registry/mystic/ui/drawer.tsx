"use client"

import * as React from "react"
import { Drawer as DrawerPrimitive } from "@base-ui/react/drawer"

import { cn } from "@/lib/utils"
import {
  clickedJustNow,
  meantForInner,
  ownerOf,
  stepBackFrom,
} from "@/lib/mystic-origin"
import { scopeOf, type Scope } from "@/lib/mystic-scope"
import { keepSpeed } from "@/lib/mystic-motion"
import { ActionRow, type ActionRowProps } from "@/components/mystic/action-row"
import { Button } from "@/components/mystic/button"
import { fadeEdges, ScrollBar } from "@/components/mystic/list"

type DrawerSide = "right" | "left" | "bottom"

const DrawerContext = React.createContext<{
  open: boolean
  busy: boolean
  side: DrawerSide
  onPress?: (inner: boolean) => void
}>({ open: false, busy: false, side: "right" })

type DrawerProps = {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** While true, neither Escape, a click outside, a swipe nor DrawerClose closes it. */
  busy?: boolean
  /** The edge it comes from. Without it, the right one, and on a phone the bottom one. */
  side?: DrawerSide
  children?: React.ReactNode
}

function Drawer({
  open: ownOpen,
  defaultOpen = false,
  onOpenChange,
  busy = false,
  side: ownSide,
  children,
}: DrawerProps) {
  const [own, setOwn] = React.useState(defaultOpen)
  const narrow = useNarrow()
  const open = ownOpen ?? own
  const side = ownSide ?? (narrow ? "bottom" : "right")
  // Whether the last press beside the drawer was meant for something that is open in it
  const inner = React.useRef(false)
  const context = React.useMemo(
    () => ({
      open,
      busy,
      side,
      onPress: (meant: boolean) => {
        inner.current = meant
      },
    }),
    [open, busy, side]
  )

  return (
    <DrawerPrimitive.Root
      open={open}
      // It leaves to where it came from
      swipeDirection={side === "bottom" ? "down" : side}
      onOpenChange={(next, details) => {
        const aside = details.reason === "outside-press" && inner.current
        if (!next && (busy || aside)) {
          details.cancel()
          return
        }
        setOwn(next)
        onOpenChange?.(next)
      }}
    >
      <DrawerContext value={context}>{children}</DrawerContext>
    </DrawerPrimitive.Root>
  )
}

/** A secondary Button, or whatever you pass as `render`. */
function DrawerTrigger({
  render = <Button variant="secondary" />,
  ...props
}: DrawerPrimitive.Trigger.Props) {
  return <DrawerPrimitive.Trigger render={render} {...props} />
}

/** Closes the drawer. A secondary Button, or whatever you pass as `render`. */
function DrawerClose({
  render = <Button variant="secondary" />,
  disabled,
  ...props
}: DrawerPrimitive.Close.Props) {
  const { busy } = React.useContext(DrawerContext)
  return (
    <DrawerPrimitive.Close
      render={render}
      disabled={disabled || busy}
      {...props}
    />
  )
}

type DrawerContentProps = Omit<
  DrawerPrimitive.Popup.Props,
  "title" | "className"
> & {
  /** Every drawer has one. Screen readers announce it. */
  title: React.ReactNode
  description?: React.ReactNode
  /** Applies to the whole drawer, for example its width. */
  className?: string
}

function DrawerContent({
  title,
  description,
  className,
  children,
  finalFocus,
  ...props
}: DrawerContentProps) {
  React.useEffect(keepSpeed, [])
  const { open, busy, side, onPress } = React.useContext(DrawerContext)
  const [scope, setScope] = React.useState<Scope>({})
  const [wasOpen, setWasOpen] = React.useState(false)
  if (wasOpen !== open) {
    setWasOpen(open)
    if (open) setScope(scopeOf(clickedJustNow()))
  }
  const popup = React.useRef<HTMLDivElement>(null)
  useOrigin(popup, open, finalFocus === undefined)

  return (
    <DrawerPrimitive.VirtualKeyboardProvider>
      <DrawerPrimitive.Portal
        data-surface={scope.surface}
        data-density={scope.density}
        data-icons={scope.icons}
        className={scope.theme}
      >
        <DrawerPrimitive.Backdrop
          data-slot="drawer-backdrop"
          className="fixed inset-0 z-50 bg-(--mystic-backdrop) opacity-[calc(1-var(--drawer-swipe-progress,0))] transition-opacity duration-350 data-ending-style:pointer-events-none data-ending-style:opacity-0 data-ending-style:duration-[calc(var(--drawer-swipe-strength,1)*350ms)] data-starting-style:opacity-0 data-swiping:duration-0 motion-reduce:transition-none"
        />
        <DrawerPrimitive.Viewport
          // The page can be used again as soon as the drawer starts to leave
          className={cn(
            "fixed inset-0 z-50 flex touch-none overflow-clip p-2 data-ending-style:pointer-events-none sm:p-3",
            side === "bottom" && "items-end justify-center pt-10 sm:pt-16",
            // The strip where the scrollbar of the page was already is a part of the space on the right
            side === "right" &&
              "justify-end pl-10 [--space:0.5rem] sm:pr-[max(var(--mystic-tray-gap)+1px,var(--space)-100vw+100%)] sm:[--space:0.75rem]",
            side === "left" && "justify-start pr-10"
          )}
          onPointerDownCapture={(event) => onPress?.(meantForInner(event))}
          onMouseDown={(event) => {
            // A click beside a busy drawer does nothing, so it does not take the focus away either
            if (busy && event.target === event.currentTarget)
              event.preventDefault()
          }}
        >
          <DrawerPrimitive.Popup
            ref={popup}
            data-slot="drawer"
            data-side={side}
            finalFocus={finalFocus}
            className={cn(
              // The mouse selects text in the content, so it pulls the drawer by the space around that.
              // Off the window it still has a shadow, so it goes a little further than its own size
              "group/drawer mystic-on-card relative flex max-h-full w-full flex-col mystic-inset p-(--mystic-inset) pt-[calc(var(--mystic-inset)+var(--mystic-indent-row))] text-start text-sm/5 text-mystic-ink outline-none select-none [scale:calc(1-var(--nested-drawers,0)*0.04)] [transform:translate(var(--drawer-swipe-movement-x,0px),var(--drawer-swipe-movement-y,0px))] [transition:transform_var(--mystic-duration)_var(--mystic-ease),scale_var(--mystic-duration)_var(--mystic-ease),opacity_.2s]",
              "data-ending-style:duration-[calc(var(--drawer-swipe-strength,1)*464ms)] data-swiping:duration-0",
              "motion-reduce:transition-opacity motion-reduce:duration-200 motion-reduce:data-ending-style:opacity-0 motion-reduce:data-starting-style:opacity-0",
              side === "bottom" &&
                "max-w-lg origin-top motion-safe:data-ending-style:[transform:translateY(calc(100%+4rem))] motion-safe:data-starting-style:[transform:translateY(calc(100%+4rem))]",
              side === "right" &&
                "max-w-100 motion-safe:data-ending-style:[transform:translateX(calc(100%+4rem))] motion-safe:data-starting-style:[transform:translateX(calc(100%+4rem))]",
              side === "left" &&
                "max-w-100 motion-safe:data-ending-style:[transform:translateX(calc(-100%-4rem))] motion-safe:data-starting-style:[transform:translateX(calc(-100%-4rem))]",
              className
            )}
            {...props}
          >
            <div className="mystic-sheet absolute inset-0 rounded-(--mystic-radius-card) after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:bg-(--mystic-backdrop) after:opacity-0 after:transition-opacity after:duration-350 group-data-nested-drawer-open/drawer:after:opacity-100" />
            {side === "bottom" ? (
              // Says that it can be pulled down. The whole drawer can, this is only the sign
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 flex h-5 cursor-grab touch-none justify-center pt-2 active:cursor-grabbing"
              >
                <span className="h-1 w-9 rounded-xs bg-(--mystic-grabber)" />
              </div>
            ) : null}
            <DrawerPrimitive.Content
              data-slot="drawer-content"
              className="relative flex min-h-0 flex-1 touch-auto flex-col select-text *:shrink-0 [&_[data-slot=drawer-actions]]:mt-auto [&>form]:flex [&>form]:min-h-0 [&>form]:flex-1 [&>form]:flex-col"
            >
              <div className="px-(--mystic-indent)">
                <DrawerPrimitive.Title className="text-base/6 font-semibold tracking-[-0.01em] wrap-anywhere">
                  {title}
                </DrawerPrimitive.Title>
                {description ? (
                  <DrawerPrimitive.Description
                    // Not always a sentence, so not always a paragraph
                    render={<div />}
                    className="mt-1 text-pretty wrap-anywhere text-mystic-mute"
                  >
                    {description}
                  </DrawerPrimitive.Description>
                ) : null}
              </div>
              {children}
            </DrawerPrimitive.Content>
          </DrawerPrimitive.Popup>
        </DrawerPrimitive.Viewport>
      </DrawerPrimitive.Portal>
    </DrawerPrimitive.VirtualKeyboardProvider>
  )
}

/** The part that scrolls. The title above it and the buttons below it stay where they are. */
function DrawerBody({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  const body = React.useRef<HTMLDivElement>(null)
  const inner = React.useRef<HTMLDivElement>(null)

  React.useLayoutEffect(() => {
    const element = body.current
    if (!element || !inner.current) return
    const observer = new ResizeObserver(() => fadeEdges(element))
    observer.observe(element)
    observer.observe(inner.current)
    return () => observer.disconnect()
  }, [])

  return (
    <>
      <div
        ref={body}
        data-slot="drawer-body"
        onScroll={(event) => fadeEdges(event.currentTarget)}
        // Wider than its content, so the tray and the ring of a field are not cut off
        className="-mx-(--mystic-inset) mt-3 -mb-4 min-h-0 !shrink grow overflow-y-auto overscroll-contain px-(--mystic-inset) pt-2 pb-4 [mask-image:linear-gradient(transparent,#000_var(--above,0px),#000_calc(100%-var(--below,0px)),transparent)] [scrollbar-width:none] [&:has(+[data-slot=scroll-bar]:last-child)]:-mb-(--mystic-inset)"
      >
        <div
          ref={inner}
          className={cn("grid gap-(--mystic-gap)", className)}
          {...props}
        >
          {children}
        </div>
      </div>
      <ScrollBar />
    </>
  )
}

type DrawerActionsProps = Omit<ActionRowProps, "shakes">

/** The buttons at the bottom. They share the width, and keep it while one of them is loading. */
function DrawerActions(props: DrawerActionsProps) {
  return (
    <ActionRow
      data-slot="drawer-actions"
      shakes="[data-slot=drawer-content]"
      {...props}
    />
  )
}

/** A phone held upright. There the thumb reaches the bottom edge, not the side. */
function useNarrow() {
  return React.useSyncExternalStore(
    (change) => {
      const query = window.matchMedia(NARROW)
      query.addEventListener("change", change)
      return () => query.removeEventListener("change", change)
    },
    () => window.matchMedia(NARROW).matches,
    () => false
  )
}

const NARROW = "(width < 40rem)"

/** Steps the page back from the right place, and gives the keyboard back as soon as it closes. */
function useOrigin(
  popupRef: React.RefObject<HTMLDivElement | null>,
  open: boolean,
  returnsFocus: boolean
) {
  const from = React.useRef<{
    clicked: HTMLElement | null
    focused: Element | null
  }>(null)

  React.useLayoutEffect(() => {
    if (open) {
      if (popupRef.current) popupRef.current.inert = false
      const clicked = clickedJustNow()
      from.current = { clicked, focused: document.activeElement }
      stepBackFrom(clicked)
      return
    }
    const { clicked = null, focused = null } = from.current ?? {}
    from.current = null
    const root = popupRef.current
    if (!root) return
    if (returnsFocus && root.contains(document.activeElement)) {
      // The keyboard goes on from the button at once, not after the motion
      const target =
        focused !== document.body && focused?.isConnected
          ? focused
          : ownerOf(clicked)
      if (target instanceof HTMLElement) target.focus({ preventScroll: true })
    }
    // With a finalFocus it still has the keyboard, and a second Enter would do the same thing again
    root.inert = true
  }, [popupRef, open, returnsFocus])
}

export {
  Drawer,
  DrawerActions,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerTrigger,
  type DrawerActionsProps,
  type DrawerContentProps,
  type DrawerProps,
  type DrawerSide,
}
