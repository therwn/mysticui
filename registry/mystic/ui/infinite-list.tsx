"use client"

import * as React from "react"

import { prefersReducedMotion, springOf } from "@/lib/mystic-motion"
import { Button } from "@/components/mystic/button"
import { RetryIcon } from "@/components/mystic/icons"
import { Spinner } from "@/components/mystic/spinner"

type InfiniteListProps = Omit<React.ComponentProps<"ul">, "aria-label"> & {
  /** What is in it, such as "Posts". Not shown. */
  label: string
  /** Loads the next ones and adds them to your rows. The promise says when they are there, or that it failed. */
  onMore: () => Promise<unknown>
  /** False when there is nothing left. */
  hasMore: boolean
  /** How far before the end it begins, in pixels. */
  ahead?: number
  /** Asks with a button instead, for a page whose footer has to be reached. */
  manual?: boolean
  loadingLabel?: string
  moreLabel?: string
  failedLabel?: string
  retryLabel?: string
  /** Below the last row, when there is nothing left. */
  end?: React.ReactNode
}

/** Where the list scrolls, if that is not the page. */
function scrollerOf(element: Element) {
  for (let up = element.parentElement; up; up = up.parentElement)
    if (
      /auto|scroll/.test(getComputedStyle(up).overflowY) &&
      up !== document.body &&
      up !== document.documentElement
    )
      return up
  return null
}

/** A list that gets longer before its end is reached. Put `<li>`s into it. */
function InfiniteList({
  label,
  onMore,
  hasMore,
  ahead = 600,
  manual = false,
  loadingLabel = "Loading more",
  moreLabel = "Show more",
  failedLabel = "That did not load",
  retryLabel = "Try again",
  end = "That is all",
  className,
  children,
  ref,
  ...props
}: InfiniteListProps) {
  const list = React.useRef<HTMLUListElement>(null)
  React.useImperativeHandle(ref, () => list.current!)
  const foot = React.useRef<HTMLDivElement>(null)
  const busy = React.useRef(false)
  const [state, setState] = React.useState<"idle" | "loading" | "failed">(
    "idle"
  )
  const count = React.Children.count(children)
  const last = React.useRef(count)

  const load = React.useEffectEvent(() => {
    if (busy.current || !hasMore) return
    busy.current = true
    setState("loading")
    onMore().then(
      () => {
        busy.current = false
        setState("idle")
      },
      () => {
        busy.current = false
        setState("failed")
      }
    )
  })

  React.useEffect(() => {
    const element = foot.current
    if (!element || !hasMore || manual || state !== "idle") return
    // It looks anew after every load, because the end may still be near
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) load()
      },
      { root: scrollerOf(element), rootMargin: `${ahead}px 0px` }
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [hasMore, manual, state, count, ahead])

  // Those that are seen as they arrive come up one after the other
  React.useLayoutEffect(() => {
    const element = list.current
    const was = last.current
    last.current = count
    if (!element || count <= was || !was || prefersReducedMotion()) return
    const spring = springOf(element)
    const fresh = [...element.children].slice(was, was + 12)
    fresh.forEach((row, index) => {
      const delay = index * 35
      row.animate(
        { translate: ["0 14px", "0 0"] },
        { ...spring, delay, fill: "backwards" }
      )
      row.animate(
        { opacity: [0, 1] },
        { duration: 220, delay, easing: "ease-out", fill: "backwards" }
      )
    })
  }, [count])

  return (
    <div data-slot="infinite-list" className="w-full text-start">
      <ul
        ref={list}
        aria-label={label}
        aria-busy={state === "loading" || undefined}
        className={className}
        {...props}
      >
        {children}
      </ul>
      {/* Always as high, whatever it says */}
      <div
        ref={foot}
        tabIndex={-1}
        className="grid h-16 place-items-center text-sm/5 text-mystic-mute outline-none"
      >
        {!hasMore ? (
          <span className="mystic-swap-in">{end}</span>
        ) : state === "failed" ? (
          <span role="alert" className="mystic-swap-in flex items-center gap-3">
            {failedLabel}
            <Button
              size="sm"
              icon={<RetryIcon />}
              onClick={() => {
                // The button goes away, so the keyboard waits in its place
                foot.current?.focus({ preventScroll: true })
                load()
              }}
            >
              {retryLabel}
            </Button>
          </span>
        ) : state === "loading" ? (
          <Spinner shape="stones" label={loadingLabel} delay={200} />
        ) : manual ? (
          <Button
            size="sm"
            onClick={() => {
              foot.current?.focus({ preventScroll: true })
              load()
            }}
          >
            {moreLabel}
          </Button>
        ) : null}
      </div>
    </div>
  )
}

export { InfiniteList, type InfiniteListProps }
