"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { between, boxOf, cut, isOnPage, type Box } from "@/lib/mystic-box"
import {
  arrivalOf,
  goWith,
  prefersReducedMotion,
  speedOf,
  springOn,
  springTo,
} from "@/lib/mystic-motion"
import { scopeOf, type Scope } from "@/lib/mystic-scope"

type Place = Scope & { gap: number }

/** The surface and theme of the button, and how far from it to open. A tray on both sides takes 4px each. */
function placeOf(trigger: Element | null): Place {
  if (!trigger) return { gap: 8 }
  const tray = trayOf(trigger)
  return { ...scopeOf(trigger), gap: 8 + tray }
}

/** How far the tray reaches out of a control. Zero on deep. */
function trayOf(element: Element) {
  const gap = getComputedStyle(element).getPropertyValue("--mystic-tray-gap")
  return parseFloat(gap) ? parseFloat(gap) + 1 : 0
}

/** Copies the surroundings of the button each time it opens something, and keeps them on the way out. */
function usePlace(open: boolean, trigger: Element | null) {
  const [seen, setSeen] = React.useState<Element | null>(null)
  const [place, setPlace] = React.useState<Place>({ gap: 8 })
  const now = open ? trigger : null
  if (seen !== now) {
    setSeen(now)
    if (now) setPlace(placeOf(now))
  }
  return place
}

/**
 * Slides out from behind the button that opened it, and goes back there. Belongs inside a popup of
 * Base UI. The surface is a layer of its own that changes size, and the content is only uncovered,
 * so no text gets stretched.
 */
function GrowingSheet({
  open,
  trigger,
  atPoint = false,
  rows,
  className,
  children,
}: {
  open: boolean
  trigger: HTMLElement | null
  /** Unfolds from the point where the popup touches the pointer. For what has no button to come from. */
  atPoint?: boolean
  /** Selects the rows that come in one after the other. Without it, the content comes in as one. */
  rows?: string
  /** The corner of the surface. */
  className?: string
  children: React.ReactNode
}) {
  const surface = React.useRef<HTMLDivElement>(null)
  const uncovered = React.useRef<HTMLDivElement>(null)
  const content = React.useRef<HTMLDivElement>(null)
  const moving = React.useRef<Animation[]>([])
  const frame = React.useRef(0)
  const wasOpen = React.useRef(false)

  React.useLayoutEffect(() => {
    const panel = surface.current
    const cover = uncovered.current
    const inner = content.current
    const root = panel?.parentElement
    if (!panel || !cover || !inner || !root || wasOpen.current === open) return
    wasOpen.current = open
    // On its way out it still has the keyboard, and a second Enter would do the same thing again
    root.inert = !open
    cancelAnimationFrame(frame.current)
    root.style.opacity = ""
    if (prefersReducedMotion()) return

    // Wherever an unfinished motion has left it
    const start = !open || moving.current.length > 0 ? boxOf(panel, root) : null
    const speed = speedOf(...moving.current)
    moving.current.forEach((animation) => animation.cancel())
    moving.current = []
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
      element: Element,
      keyframes: PropertyIndexedKeyframes,
      options: KeyframeAnimationOptions
    ) => moving.current.push(element.animate(keyframes, options))
    const rest = () => {
      root.style.clipPath = ""
      moving.current = []
    }

    const grow = () => {
      root.style.opacity = ""
      if (!root.isConnected) return
      const from = trigger && isOnPage(trigger) ? trigger : null
      if (!from && !atPoint) {
        play(root, { scale: [0.94, 1] })
        fade(root, { opacity: [0, 1] }, { duration: 180, easing: "ease-out" })
        return
      }
      const full = boxOf(panel, root)
      const home = from ? boxOf(from, root) : cornerOf(full, root)
      const small = start ?? home
      if (from) root.style.clipPath = behind(home, trayOf(from))
      else
        fade(root, { opacity: [0, 1] }, { duration: 120, easing: "ease-out" })
      const grown = springOn(play(panel, between(small, full)), speed)
      goWith(
        play(cover, { clipPath: [cut(small, full), cut(full, full)] }),
        grown
      ).onfinish = rest

      const up = root.dataset.side === "top"
      const list = rows ? [...inner.querySelectorAll(rows)] : []
      list.forEach((row, index) => {
        play(
          row,
          {
            opacity: [0, 1],
            transform: [`translateY(${up ? 14 : -14}px)`, "none"],
          },
          // A long list does not make anyone wait for its end
          { delay: Math.min(up ? list.length - 1 - index : index, 9) * 28 }
        )
      })
      if (!rows) {
        // No blur here: it made Chrome drop frames for up to 300ms the first few times
        fade(
          inner,
          { opacity: [0, 1] },
          { duration: 260, delay: 90, fill: "backwards", easing: "ease-out" }
        )
        play(inner, { transform: [`translateY(${up ? 14 : -14}px)`, "none"] })
      }
    }

    if (open) {
      if (start) return grow()
      // By the next frame it is known on which side of the button there is room
      root.style.opacity = "0"
      frame.current = requestAnimationFrame(grow)
      return
    }

    // It leaves the page when the animation on its root has finished
    if (!trigger || !isOnPage(trigger)) {
      fade(
        root,
        { opacity: [1, 0], scale: [1, 0.94] },
        { duration: 180, easing: "ease-out", fill: "forwards" }
      )
      return
    }
    const full = boxOf(panel, root)
    const small = boxOf(trigger, root)
    const large = start ?? full
    const quick = { duration: 464, fill: "both" } as const
    root.style.clipPath = behind(small, trayOf(trigger))
    const shrunk = springOn(play(panel, between(large, small), quick), speed)
    goWith(
      play(cover, { clipPath: [cut(large, full), cut(small, full)] }, quick),
      shrunk
    )
    fade(
      inner,
      { opacity: [1, 0] },
      { duration: 150, fill: "forwards", easing: "ease-out" }
    )
    // By now it is behind the button, and only its shadow is left
    fade(
      root,
      { opacity: [1, 0] },
      {
        duration: 100,
        delay: Math.max(300, arrivalOf(shrunk) + 50),
        fill: "both",
        easing: "ease",
      }
    )
  }, [open, trigger, atPoint, rows])

  return (
    <>
      <div
        ref={surface}
        data-slot="popup-surface"
        className={cn(
          "mystic-sheet absolute inset-0 in-data-ending-style:[--mystic-far:transparent] in-data-starting-style:[--mystic-far:transparent]",
          className
        )}
      />
      <div ref={uncovered} className="mystic-on-card relative">
        <div ref={content}>{children}</div>
      </div>
    </>
  )
}

/** A small square in the corner of the popup where the pointer is. */
function cornerOf(full: Box, root: HTMLElement): Box {
  const size = 40
  const [x, y] = getComputedStyle(root)
    .transformOrigin.split(" ")
    .map(parseFloat)
  const along = (at: number, length: number) =>
    (Math.min(Math.max(at / length, 0), 1) || 0) * (length - size)
  return {
    ...full,
    left: along(x, full.width),
    top: along(y, full.height),
    width: size,
    height: size,
  }
}

/** Everything but the shape of the button and its tray, so what grows out of it comes from behind. */
function behind(button: Box, tray: number) {
  const x = button.left - tray
  const y = button.top - tray
  const width = button.width + 2 * tray
  const height = button.height + 2 * tray
  const r = Math.min(
    parseFloat(button.radius) + tray || 0,
    width / 2,
    height / 2
  )
  const arc = (dx: number, dy: number) => `a${r} ${r} 0 0 1 ${dx} ${dy}`
  return `path(evenodd, "M-4000 -4000H8000V8000H-4000Z M${x + r} ${y}h${width - 2 * r}${arc(r, r)}v${height - 2 * r}${arc(-r, r)}h${2 * r - width}${arc(-r, -r)}v${2 * r - height}${arc(r, -r)}Z")`
}

/** One ref for the component and one for whoever uses it. */
function useJoinedRef<T>(
  own: (node: T | null) => void,
  givenRef: React.Ref<T> | undefined
) {
  return React.useCallback(
    (node: T | null) => {
      own(node)
      assign(givenRef, node)
    },
    [own, givenRef]
  )
}

function assign<T>(ref: React.Ref<T> | undefined, node: T | null) {
  if (typeof ref === "function") ref(node)
  else if (ref) ref.current = node
}

export { GrowingSheet, useJoinedRef, usePlace }
