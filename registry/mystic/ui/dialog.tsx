"use client"

import * as React from "react"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"

import { cn } from "@/lib/utils"
import { between, boxOf, cut, isOnPage, ride } from "@/lib/mystic-box"
import {
  arrivalOf,
  goWith,
  prefersReducedMotion,
  speedOf,
  springOn,
  springTo,
} from "@/lib/mystic-motion"
import {
  clickedJustNow,
  meantForInner,
  ownerOf,
  stepBackFrom,
} from "@/lib/mystic-origin"
import { scopeOf, type Scope } from "@/lib/mystic-scope"
import { ActionRow, type ActionRowProps } from "@/components/mystic/action-row"
import { Button } from "@/components/mystic/button"

const DialogContext = React.createContext<{
  open: boolean
  busy: boolean
  onPress?: (inner: boolean) => void
}>({ open: false, busy: false })

type DialogProps = {
  open?: boolean
  defaultOpen?: boolean
  /** The details say why, and `details.cancel()` leaves it as it was. */
  onOpenChange?: (
    open: boolean,
    details: DialogPrimitive.Root.ChangeEventDetails
  ) => void
  /** While true, neither Escape, a click outside nor DialogClose closes it. */
  busy?: boolean
  children?: React.ReactNode
}

function Dialog({
  open: ownOpen,
  defaultOpen = false,
  onOpenChange,
  busy = false,
  children,
}: DialogProps) {
  const [own, setOwn] = React.useState(defaultOpen)
  const open = ownOpen ?? own
  // Whether the last press beside the dialog was meant for something that is open in it
  const inner = React.useRef(false)
  const context = React.useMemo(
    () => ({
      open,
      busy,
      onPress: (meant: boolean) => {
        inner.current = meant
      },
    }),
    [open, busy]
  )

  return (
    <DialogPrimitive.Root
      open={open}
      onOpenChange={(next, details) => {
        const aside = details.reason === "outside-press" && inner.current
        if (!next && (busy || aside)) {
          details.cancel()
          return
        }
        onOpenChange?.(next, details)
        if (!details.isCanceled) setOwn(next)
      }}
    >
      <DialogContext value={context}>{children}</DialogContext>
    </DialogPrimitive.Root>
  )
}

/** A secondary Button, or whatever you pass as `render`. */
function DialogTrigger({
  render = <Button variant="secondary" />,
  ...props
}: DialogPrimitive.Trigger.Props) {
  return <DialogPrimitive.Trigger render={render} {...props} />
}

/** Closes the dialog. A secondary Button, or whatever you pass as `render`. */
function DialogClose({
  render = <Button variant="secondary" />,
  disabled,
  ...props
}: DialogPrimitive.Close.Props) {
  const { busy } = React.useContext(DialogContext)
  return (
    <DialogPrimitive.Close
      render={render}
      disabled={disabled || busy}
      {...props}
    />
  )
}

type DialogContentProps = Omit<
  DialogPrimitive.Popup.Props,
  "title" | "className"
> & {
  /** Every dialog has one. Screen readers announce it. */
  title: React.ReactNode
  description?: React.ReactNode
  /** Applies to the whole dialog, for example its width. */
  className?: string
}

function DialogContent({
  title,
  description,
  className,
  children,
  ...props
}: DialogContentProps) {
  return (
    <DialogWindow
      className={cn("max-w-100", className)}
      contentClassName="mystic-inset p-(--mystic-inset) pt-[calc(var(--mystic-inset)+var(--mystic-indent-row))]"
      {...props}
    >
      <div className="px-(--mystic-indent)">
        <DialogPrimitive.Title className="text-base/6 font-semibold tracking-[-0.01em] wrap-anywhere">
          {title}
        </DialogPrimitive.Title>
        {description ? (
          <DialogPrimitive.Description
            // Not always a sentence, so not always a paragraph
            render={<div />}
            className="mt-1 text-pretty wrap-anywhere text-mystic-mute"
          >
            {description}
          </DialogPrimitive.Description>
        ) : null}
      </div>
      {children}
    </DialogWindow>
  )
}

type DialogWindowProps = Omit<DialogPrimitive.Popup.Props, "className"> & {
  /** What it comes out of when nothing was clicked, for example after a key. */
  from?: HTMLElement | null
  className?: string
  /** For the space between the edge and what is in it. */
  contentClassName?: string
  /** For its place in the window of the browser. */
  viewportClassName?: string
}

/** The window without a title or any space in it, for parts such as Command. Name it with aria-label. */
function DialogWindow({
  from = null,
  className,
  viewportClassName,
  children,
  ...props
}: DialogWindowProps) {
  const { open, busy, onPress } = React.useContext(DialogContext)
  const [scope, setScope] = React.useState<Scope>({})
  const [wasOpen, setWasOpen] = React.useState(false)
  if (wasOpen !== open) {
    setWasOpen(open)
    if (open) setScope(scopeOf(clickedJustNow() ?? from))
  }

  return (
    <DialogPrimitive.Portal
      data-surface={scope.surface}
      data-density={scope.density}
      data-icons={scope.icons}
      className={scope.theme}
    >
      <DialogPrimitive.Backdrop
        data-slot="dialog-backdrop"
        className="fixed inset-0 z-50 bg-(--mystic-backdrop) transition-opacity duration-350 data-ending-style:pointer-events-none data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none"
      />
      {/* A dialog taller than the window scrolls as a whole */}
      <DialogPrimitive.Viewport
        // The page can be used again as soon as the dialog starts to leave
        className={cn(
          "fixed inset-0 z-50 grid grid-cols-[minmax(0,1fr)] place-items-center overflow-y-auto overscroll-contain p-4 data-ending-style:pointer-events-none",
          viewportClassName
        )}
        onPointerDownCapture={(event) => onPress?.(meantForInner(event))}
        onMouseDown={(event) => {
          // A click beside a busy dialog does nothing, so it does not take the focus away either
          if (busy && event.target === event.currentTarget)
            event.preventDefault()
        }}
      >
        <GrowingPopup open={open} from={from} className={className} {...props}>
          {children}
        </GrowingPopup>
      </DialogPrimitive.Viewport>
    </DialogPrimitive.Portal>
  )
}

/** Fields between the text and the buttons. */
function DialogBody({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-body"
      className={cn(
        "grid gap-(--mystic-gap) pt-[calc(1.25rem+var(--mystic-step))]",
        className
      )}
      {...props}
    />
  )
}

type DialogActionsProps = Omit<ActionRowProps, "shakes">

/** The buttons at the bottom. They share the width, and keep it while one of them is loading. */
function DialogActions(props: DialogActionsProps) {
  return (
    <ActionRow
      data-slot="dialog-actions"
      shakes="[data-slot=dialog-content]"
      {...props}
    />
  )
}

/* ---------- Motion ---------- */

type GrowingPopupProps = Omit<DialogWindowProps, "viewportClassName"> & {
  open: boolean
}

const isInWindow = (element: HTMLElement) => {
  const { top, bottom, height } = element.getBoundingClientRect()
  return height > 0 && bottom > 0 && top < window.innerHeight
}

/**
 * The button itself becomes the dialog, and the dialog goes back into the button. The surface is a
 * layer of its own that changes size, and the content is only uncovered, so no text gets stretched.
 */
function GrowingPopup({
  open,
  from: known,
  className,
  contentClassName,
  children,
  finalFocus,
  ...props
}: GrowingPopupProps) {
  const popup = React.useRef<HTMLDivElement>(null)
  const surface = React.useRef<HTMLDivElement>(null)
  const uncovered = React.useRef<HTMLDivElement>(null)
  const content = React.useRef<HTMLDivElement>(null)

  const origin = React.useRef<HTMLElement | null>(null)
  const focused = React.useRef<Element | null>(null)
  const away = React.useRef<Animation | null>(null)
  const awayTimer = React.useRef<number>(undefined)
  const moving = React.useRef<Animation[]>([])
  const wasOpen = React.useRef(false)

  React.useLayoutEffect(() => {
    const root = popup.current
    const panel = surface.current
    const cover = uncovered.current
    const inner = content.current
    if (!root || !panel || !cover || !inner || wasOpen.current === open) return
    const reopened = open && focused.current !== null
    wasOpen.current = open
    window.clearTimeout(awayTimer.current)
    const showButton = () => {
      away.current?.cancel()
      away.current = null
    }

    if (open && !reopened) {
      origin.current =
        clickedJustNow() ?? (known && isInWindow(known) ? known : null)
      focused.current = document.activeElement
      stepBackFrom(origin.current)
    }
    // A row of a menu is gone when the dialog closes, but the button of that menu is still there
    const menu = origin.current?.closest("[role=menu]")
    const from = open ? origin.current : ownerOf(origin.current)
    const home = from !== null && isOnPage(from)
    if (
      !open &&
      finalFocus === undefined &&
      root.contains(document.activeElement)
    ) {
      // The keyboard goes on from the button at once, not after the motion
      const back = focused.current
      const target = back !== document.body && back?.isConnected ? back : from
      if (target instanceof HTMLElement) target.focus({ preventScroll: true })
    }
    // With a finalFocus it still has the keyboard, and a second Enter would do the same thing again
    root.inert = !open
    if (prefersReducedMotion()) return

    // Wherever an unfinished motion has left it
    const start = reopened || !open ? boxOf(panel, root) : null
    const speed = speedOf(...moving.current)
    moving.current.forEach((animation) => animation.cancel())
    moving.current = []
    const full = boxOf(panel, root)
    const play = (
      element: Element,
      keyframes: PropertyIndexedKeyframes,
      options?: KeyframeAnimationOptions
    ) => {
      const motion = springTo(element, keyframes, options)
      moving.current.push(motion)
      return motion
    }
    const fade = (
      keyframes: PropertyIndexedKeyframes,
      options: KeyframeAnimationOptions
    ) => moving.current.push(inner.animate(keyframes, options))

    if (open) {
      if (!home) {
        play(root, { scale: [0.9, 1] })
        moving.current.push(
          root.animate(
            { opacity: [0, 1] },
            { duration: 200, easing: "ease-out" }
          )
        )
        return
      }
      const small = start ?? boxOf(from, root)
      // The sheet of a menu lies beside its rows, not behind them
      if (menu && !start) small.color = full.color
      const grown = springOn(play(panel, between(small, full)), speed)
      const clip = { clipPath: [cut(small, full), cut(full, full)] }
      goWith(play(cover, clip), grown)
      goWith(play(inner, { transform: [ride(small, full), "none"] }), grown)
      fade(
        { opacity: [0, 1] },
        { duration: 260, delay: 90, fill: "backwards", easing: "ease-out" }
      )
      away.current ??= from.animate(
        { opacity: 0 },
        { duration: 0, fill: "forwards" }
      )
      return
    }

    // The dialog leaves the page when the animation on its root has finished
    if (!home) {
      showButton()
      moving.current.push(
        root.animate(
          { opacity: [1, 0], scale: [1, 0.9] },
          // Stays until the backdrop has faded too
          { duration: 200, endDelay: 150, easing: "ease-out", fill: "forwards" }
        )
      )
      return
    }
    const small = boxOf(from, root)
    const large = start ?? full
    const quick = { duration: 464, fill: "both" } as const
    const shrunk = springOn(play(panel, between(large, small), quick), speed)
    const there = Math.max(300, arrivalOf(shrunk) + 50)
    const clip = { clipPath: [cut(large, full), cut(small, full)] }
    goWith(play(cover, clip, quick), shrunk)
    goWith(
      play(inner, { transform: ["none", ride(small, full)] }, quick),
      shrunk
    )
    fade(
      { opacity: [1, 0] },
      { duration: 150, fill: "forwards", easing: "ease-out" }
    )
    // It has arrived over the button by now, and dissolves into it
    const dissolve = root.animate(
      { opacity: [1, 0] },
      { duration: 130, delay: there, fill: "both", easing: "ease" }
    )
    moving.current.push(dissolve)
    awayTimer.current = window.setTimeout(showButton, there)
  }, [open, known, finalFocus])

  // However it left the page, the button is there again
  React.useEffect(() => {
    const root = popup.current
    return () => {
      const hidden = away.current
      queueMicrotask(() => {
        if (!root?.isConnected) hidden?.cancel()
      })
    }
  }, [])

  return (
    <DialogPrimitive.Popup
      ref={popup}
      data-slot="dialog"
      finalFocus={finalFocus}
      className={cn(
        "group/dialog mystic-on-card relative w-full text-start text-sm/5 text-mystic-ink outline-none",
        className
      )}
      {...props}
    >
      <div
        ref={surface}
        className="mystic-sheet absolute inset-0 rounded-(--mystic-radius-card) group-data-ending-style/dialog:[--mystic-far:transparent]"
      />
      <div ref={uncovered} className="relative">
        <div
          ref={content}
          data-slot="dialog-content"
          className={contentClassName}
        >
          {children}
        </div>
      </div>
    </DialogPrimitive.Popup>
  )
}

export {
  Dialog,
  DialogActions,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogTrigger,
  DialogWindow,
  type DialogActionsProps,
  type DialogContentProps,
  type DialogProps,
  type DialogWindowProps,
}
