"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { prefersReducedMotion } from "@/lib/mystic-motion"

type LoadingBarProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** Something is on its way. */
  active?: boolean
  /**
   * The address that is shown, such as `usePathname()` of your router. Then it starts by itself with a click on a
   * link to another page, and ends when this changes.
   */
  page?: string
  /** `window` lies at the top of the window. `container` at the top of the nearest box with a position. */
  position?: "window" | "container"
  /** What screen readers hear. */
  label?: string
}

/** Whoever waits longer than this has most likely stopped the page from loading. */
const longest = 15_000

/**
 * A line at the top of the window while the next page is on its way. It never stands still, and what is there within
 * a moment never shows it.
 */
function LoadingBar({
  active = false,
  page,
  position = "window",
  label = "Loading",
  className,
  ...props
}: LoadingBarProps) {
  // The page that somebody is leaving. Once another one is there, it is no longer true
  const [left, setLeft] = React.useState<string | null>(null)
  const running = active || (page !== undefined && left === page)

  React.useEffect(() => {
    if (page === undefined) return
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element).closest?.<HTMLAnchorElement>(
        "a[href]"
      )
      if (!link || event.button || link.target === "_blank" || link.download)
        return
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return
      if (
        link.origin === location.origin &&
        link.pathname !== location.pathname
      )
        setLeft(page)
    }
    // Before the router sees it, because that keeps the browser from following the link
    document.addEventListener("click", onClick, true)
    return () => document.removeEventListener("click", onClick, true)
  }, [page])

  React.useEffect(() => {
    if (left === null) return
    const timer = setTimeout(() => setLeft(null), longest)
    return () => clearTimeout(timer)
  }, [left])

  const box = React.useRef<HTMLDivElement>(null)
  const line = React.useRef<HTMLSpanElement>(null)
  const seen = React.useRef(false)

  React.useLayoutEffect(() => {
    const [track, bar] = [box.current, line.current]
    if (!track || !bar) return
    const side = getComputedStyle(track).direction === "rtl" ? 1 : -1
    const still = prefersReducedMotion()
    if (running) {
      seen.current = true
      track.animate(
        { opacity: [0, 1] },
        // A page that is there at once needs no line
        { duration: 120, delay: 140, fill: "both", easing: "ease-out" }
      )
      bar.animate(
        // Fast at first, and then slower and slower, without ever coming to a stop
        { translate: [`${side * 100}% 0`, `${side * (still ? 40 : 6)}% 0`] },
        {
          duration: still ? 0 : longest,
          delay: still ? 0 : 140,
          fill: "both",
          easing: "cubic-bezier(0.02, 0.62, 0.12, 1)",
        }
      )
      return () => {
        // Where it is now is where it goes on from
        const place = getComputedStyle(bar).translate
        const shown = getComputedStyle(track).opacity
        for (const part of [track, bar])
          part.getAnimations().forEach((animation) => animation.cancel())
        bar.style.translate = place
        track.style.opacity = shown
      }
    }
    if (!seen.current) return
    seen.current = false
    const shown = Number(track.style.opacity)
    const from = bar.style.translate
    track.style.opacity = bar.style.translate = ""
    if (shown < 0.05) return
    const end = still ? 0 : 260
    bar.animate(
      { translate: [from, "0 0"] },
      { duration: end, easing: "cubic-bezier(0.3, 0.5, 0.4, 1)", fill: "both" }
    )
    track.animate(
      { opacity: [Math.max(shown, 0.6), 1, 1, 0], offset: [0, 0.2, 0.5, 1] },
      { duration: end + 260, fill: "backwards" }
    )
  }, [running])

  return (
    <div
      ref={box}
      data-slot="loading-bar"
      role={running ? "progressbar" : undefined}
      aria-label={running ? label : undefined}
      aria-hidden={running ? undefined : true}
      className={cn(
        "pointer-events-none inset-x-0 top-0 z-60 h-0.5 overflow-clip opacity-0",
        position === "window" ? "fixed" : "absolute",
        className
      )}
      {...props}
    >
      <span
        ref={line}
        className="block h-full -translate-x-full rounded-e-full bg-mystic-ink rtl:translate-x-full forced-colors:bg-[Highlight]"
      />
    </div>
  )
}

export { LoadingBar, type LoadingBarProps }
