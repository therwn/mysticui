"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { prefersReducedMotion, springTo } from "@/lib/mystic-motion"
import {
  CloseIcon,
  drawIcon,
  ErrorIcon,
  InfoIcon,
  SuccessIcon,
  WarningIcon,
} from "@/components/mystic/icons"

type AlertTone = "neutral" | "accent" | "success" | "warning" | "error"

type AlertProps = Omit<React.ComponentProps<"div">, "title"> & {
  /** What it is about, in one line. */
  title: React.ReactNode
  /** More about it, and what to do. */
  children?: React.ReactNode
  tone?: AlertTone
  /** Takes the place of the sign that belongs to the tone. */
  icon?: React.ReactNode
  /** One small secondary Button, usually. */
  action?: React.ReactNode
  /** Adds a cross, and says that it was pressed. */
  onClose?: () => void
  /** The name of the cross for screen readers. */
  closeLabel?: string
  /** To let it come and go. It makes its own room and gives it back. */
  open?: boolean
}

/** Something about this page or form that stays until it is no longer true. */
function Alert({
  title,
  children,
  tone = "neutral",
  icon,
  action,
  onClose,
  closeLabel = "Close",
  open: asked = true,
  className,
  ...props
}: AlertProps) {
  const [closed, setClosed] = React.useState(false)
  const [wasAsked, setWasAsked] = React.useState(asked)
  if (wasAsked !== asked) {
    setWasAsked(asked)
    setClosed(false)
  }
  const open = asked && !closed
  const Sign = signs[tone]

  // What it says stays in it on the way out
  const [here, setHere] = React.useState(open)
  if (open && !here) setHere(true)
  const place = usePlace(open, here, () => setHere(false))

  return (
    <div
      ref={place}
      data-slot="alert"
      // It is announced when it comes, not when it was on the page from the start
      role={tone === "error" || tone === "warning" ? "alert" : "status"}
      // Without anything in it, it must not take a gap of the layout around it
      className={cn("@container text-start empty:absolute", className)}
      {...props}
    >
      {here ? (
        <div
          inert={!open}
          data-tone={tone}
          // The sign moves when the pointer comes, as the icon of a button does
          data-icon-trigger=""
          className={cn(
            "mystic-note grid grid-cols-[var(--mystic-height-small)_minmax(0,1fr)_auto_auto] items-center rounded-(--mystic-radius-toast) p-(--mystic-pad-small) text-sm/5",
            // Two lines make 16px above and below the sign, so it gets as much at the side
            children && "px-4"
          )}
        >
          <span
            data-tone={tone}
            aria-hidden="true"
            className="mystic-badge grid size-(--mystic-height-small) place-items-center rounded-(--mystic-radius-small) data-[tone=neutral]:text-mystic-mute [&_svg:not([class*='size-'])]:size-4.5"
          >
            {icon ?? <Sign />}
          </span>
          <div className="mx-3 grid min-h-(--mystic-height-small) content-center">
            <p className="font-semibold text-pretty wrap-anywhere">{title}</p>
            {children ? (
              <div className="text-[0.8125rem]/5 text-pretty wrap-anywhere text-mystic-mute">
                {children}
              </div>
            ) : null}
          </div>
          {action ? (
            <div className="mystic-inlay col-start-2 row-start-2 ms-3 pt-3 @sm:col-start-3 @sm:row-start-1 @sm:ms-0 @sm:pt-0">
              {action}
            </div>
          ) : null}
          {onClose ? (
            <button
              type="button"
              aria-label={closeLabel}
              onClick={() => {
                setClosed(true)
                onClose()
              }}
              className="relative col-start-4 row-start-1 grid size-(--mystic-height-small) cursor-pointer place-items-center rounded-(--mystic-radius-small) text-mystic-mute outline-0 outline-(--mystic-ring) transition-colors duration-200 [-webkit-tap-highlight-color:transparent] hover:text-mystic-ink focus-visible:outline-2 pointer-coarse:after:absolute pointer-coarse:after:-inset-x-1.5 pointer-coarse:after:inset-y-[calc(var(--mystic-half)-.375rem)]"
            >
              <CloseIcon />
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

const signs = {
  neutral: InfoIcon,
  accent: InfoIcon,
  success: SuccessIcon,
  warning: WarningIcon,
  error: ErrorIcon,
}

/** It opens up the room it needs, gap included, and closes it again. On the first page nothing moves. */
function usePlace(open: boolean, here: boolean, onGone: () => void) {
  const element = React.useRef<HTMLDivElement>(null)
  const wasOpen = React.useRef(open)
  const moving = React.useRef<Animation[]>([])
  const gone = React.useEffectEvent(onGone)

  React.useLayoutEffect(() => {
    const root = element.current
    const face = root?.firstElementChild
    if (!root || !face) {
      // Nothing is in it now, so the closed state can be let go of without a flash of the open one
      moving.current.forEach((motion) => motion.cancel())
      moving.current = []
      return
    }
    if (wasOpen.current === open) return
    wasOpen.current = open
    if (prefersReducedMotion()) {
      if (!open) gone()
      return
    }

    // Wherever an unfinished motion has left it
    const running = moving.current.length > 0
    const seen = getComputedStyle(root)
    const at = {
      height: seen.height,
      opacity: Number(getComputedStyle(face).opacity),
    }
    // The gap around it goes away with it. In a grid its own margin cannot take that, only that of a neighbour
    const next = root.nextElementSibling
    const neighbour = next ?? root.previousElementSibling
    const gap = parseFloat(getComputedStyle(root.parentElement!).rowGap) || 0
    moving.current.forEach((motion) => motion.cancel())
    const full = root.offsetHeight
    const start = running ? at.height : open ? "0px" : `${full}px`
    // As much of the gap is left as there is of the height
    const from = -gap * (1 - Math.min(parseFloat(start) / full, 1))
    const to = open ? 0 : -gap

    const room = springTo(
      root,
      { height: [start, open ? `${full}px` : "0px"] },
      { fill: "both" }
    )
    moving.current = [
      room,
      face.animate(
        { opacity: [running ? at.opacity : open ? 0 : 1, open ? 1 : 0] },
        open
          ? { duration: 240, delay: 60, fill: "both", easing: "ease" }
          : { duration: 140, fill: "both", easing: "ease-out" }
      ),
    ]
    if (neighbour && gap)
      moving.current.push(
        springTo(
          neighbour,
          {
            [next ? "marginTop" : "marginBottom"]: [`${from}px`, `${to}px`],
          },
          { fill: "both", composite: "add" }
        )
      )
    if (open) {
      moving.current.push(springTo(face, { scale: [0.96, 1] }))
      drawIcon(face.querySelector("[data-tone]"))
    }
    room.onfinish = () => {
      if (!open) return gone()
      moving.current.forEach((motion) => motion.cancel())
      moving.current = []
    }
  }, [open, here])

  return element
}

export { Alert, type AlertProps, type AlertTone }
