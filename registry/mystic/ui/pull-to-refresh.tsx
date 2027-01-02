"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import {
  goWith,
  handSpeed,
  prefersReducedMotion,
  springTo,
  thrown,
} from "@/lib/mystic-motion"
import { StatusIcon } from "@/components/mystic/status-icon"

type PullToRefreshProps = Omit<React.ComponentProps<"div">, "onError"> & {
  /** Gets what is new. The promise says when it is there, or that it failed. */
  onRefresh: () => Promise<unknown>
  /** Pulls with a mouse too. Only for a preview: on a computer people look for a button. */
  mouse?: boolean
  disabled?: boolean
  loadingLabel?: string
  doneLabel?: string
  failedLabel?: string
}

/** How far it has to come down, and where it waits. */
const FAR = 64
const REST = 52

type State = "idle" | "pulling" | "loading" | "success" | "error"

/** At the top there is something to pull, everywhere else it is a scroll like any other. */
function atTop(from: Element, root: Element) {
  for (let up: Element | null = from; up; up = up.parentElement) {
    if (up === document.body || up === document.documentElement) break
    if (up.scrollTop > 0) return false
    // The box in which all of it scrolls. What lies around that does not matter
    if (up.contains(root) && /auto|scroll/.test(getComputedStyle(up).overflowY))
      return true
  }
  return window.scrollY <= 0
}

/** The page is pulled down and the ring fills. Let go, and it gets what is new. */
function PullToRefresh({
  onRefresh,
  mouse = false,
  disabled = false,
  loadingLabel = "Getting what is new",
  doneLabel = "Up to date",
  failedLabel = "Could not get what is new",
  className,
  children,
  ref,
  ...props
}: PullToRefreshProps) {
  const root = React.useRef<HTMLDivElement>(null)
  React.useImperativeHandle(ref, () => root.current!)
  const page = React.useRef<HTMLDivElement>(null)
  const sign = React.useRef<HTMLSpanElement>(null)
  const [state, setState] = React.useState<State>("idle")

  const refresh = React.useEffectEvent(() => onRefresh())

  React.useEffect(() => {
    const element = root.current
    const content = page.current
    const mark = sign.current
    if (!element || !content || !mark || disabled) return
    let start: { x: number; y: number } | null = null
    let pulling = false
    let busy = false
    let depth = 0
    let hand = handSpeed()
    let alive = true

    const paint = (down: number) => {
      depth = down
      content.style.translate = down ? `0 ${down}px` : ""
      // It lies in the middle of the gap, and fills up to the point where letting go is enough
      mark.style.translate = `-50% ${down / 2 - 10}px`
      mark.style.opacity = String(Math.min(1, Math.max(0, (down - 12) / 20)))
      mark.style.setProperty("--mystic-reach", String(Math.min(1, down / FAR)))
    }
    /** From where the finger left it to where it stays. What still goes down goes on a little first. */
    const settle = (to: number, speed = 0) => {
      const from = depth
      const opacity = mark.style.opacity
      paint(to)
      if (prefersReducedMotion() || from === to) return
      const page = thrown(
        springTo(content, { translate: [`0 ${from}px`, `0 ${to}px`] }),
        Math.max(speed, 0),
        to - from
      )
      goWith(
        springTo(mark, {
          translate: [`-50% ${from / 2 - 10}px`, `-50% ${to / 2 - 10}px`],
        }),
        page
      )
      mark.animate({ opacity: [opacity, mark.style.opacity] }, 200)
    }

    const down = (x: number, y: number, target: EventTarget | null) => {
      if (busy || !(target instanceof Element) || !atTop(target, element))
        return
      start = { x, y }
      pulling = false
    }
    const move = (x: number, y: number) => {
      if (!start) return false
      const way = y - start.y
      if (!pulling) {
        // Up or to the side is a scroll or a swipe, and belongs to somebody else
        if (Math.abs(x - start.x) > Math.abs(way) || way < 0) {
          if (Math.hypot(x - start.x, way) > 6) start = null
          return false
        }
        if (way < 6) return false
        pulling = true
        start.y = y
        hand = handSpeed()
        content.getAnimations().forEach((animation) => animation.cancel())
        setState("pulling")
      }
      // It gives way at first and then less and less
      const pulled = Math.max(0, y - start.y)
      paint(140 * (1 - Math.exp(-pulled / 170)))
      hand.at(depth)
      return true
    }
    const up = (counts: boolean) => {
      const enough = counts && pulling && depth >= FAR
      const was = pulling
      const speed = counts ? hand.end() : 0
      start = null
      pulling = false
      if (!was) return
      if (!enough) {
        settle(0, speed)
        setState("idle")
        return
      }
      busy = true
      settle(REST, speed)
      setState("loading")
      const end = (state: State) => {
        if (!alive) return
        setState(state)
        // The mark is drawn first, then everything goes back
        window.setTimeout(() => {
          if (!alive) return
          busy = false
          settle(0)
          window.setTimeout(() => {
            if (alive && !busy) setState("idle")
          }, 250)
        }, 650)
      }
      refresh().then(
        () => end("success"),
        () => end("error")
      )
    }

    const letGo = () => up(true)
    /** A second finger, or the phone took the touch away. Nobody has let go then. */
    const takeBack = () => up(false)

    const stop = new AbortController()
    const { signal } = stop
    element.addEventListener(
      "touchstart",
      (event) => {
        if (event.touches.length > 1) return takeBack()
        const { clientX, clientY } = event.touches[0]
        down(clientX, clientY, event.target)
      },
      { passive: true, signal }
    )
    element.addEventListener(
      "touchmove",
      (event) => {
        const { clientX, clientY } = event.touches[0]
        // Only while it is pulled the page must not scroll or reload by itself
        if (move(clientX, clientY) && event.cancelable) event.preventDefault()
      },
      { passive: false, signal }
    )
    element.addEventListener("touchend", letGo, { signal })
    element.addEventListener("touchcancel", takeBack, { signal })
    if (mouse) {
      element.addEventListener(
        "pointerdown",
        (event) => {
          if (event.pointerType === "mouse" && event.button === 0)
            down(event.clientX, event.clientY, event.target)
        },
        { signal }
      )
      window.addEventListener(
        "pointermove",
        (event) => {
          if (event.pointerType === "mouse") move(event.clientX, event.clientY)
        },
        { signal }
      )
      window.addEventListener("pointerup", letGo, { signal })
    }
    paint(0)
    return () => {
      alive = false
      stop.abort()
      paint(0)
    }
  }, [disabled, mouse])

  const said =
    state === "loading"
      ? loadingLabel
      : state === "success"
        ? doneLabel
        : state === "error"
          ? failedLabel
          : ""
  return (
    <div
      ref={root}
      data-slot="pull-to-refresh"
      data-state={state}
      className={cn(
        "relative overscroll-y-contain",
        mouse && "cursor-grab select-none active:cursor-grabbing",
        className
      )}
      {...props}
    >
      <span
        ref={sign}
        aria-hidden="true"
        className="absolute top-0 left-1/2 opacity-0"
      >
        <StatusIcon
          status={state === "success" || state === "error" ? state : "loading"}
          measured={state === "pulling" || state === "idle"}
          className="size-5 text-mystic-ink"
        />
      </span>
      <div ref={page} data-slot="pull-to-refresh-content">
        {children}
      </div>
      <span role="status" className="sr-only">
        {said}
      </span>
    </div>
  )
}

export { PullToRefresh, type PullToRefreshProps }
