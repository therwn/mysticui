"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { prefersReducedMotion, springTo } from "@/lib/mystic-motion"

type SkeletonProps = Omit<React.ComponentProps<"span">, "children">

/** Stands where something is on its way, in the same size. Size and corner come from `className`. */
function Skeleton({ className, ...props }: SkeletonProps) {
  return (
    <span
      data-slot="skeleton"
      aria-hidden="true"
      className={cn(
        "mystic-skeleton block h-4 rounded-(--mystic-radius-key)",
        className
      )}
      {...props}
    />
  )
}

type SkeletonTextProps = Omit<React.ComponentProps<"span">, "children"> & {
  lines?: number
}

/** Lines of text, 20px each as in a control or a card. The last one is shorter, as it is in most texts. */
function SkeletonText({ lines = 2, className, ...props }: SkeletonTextProps) {
  return (
    <span
      data-slot="skeleton-text"
      aria-hidden="true"
      className={cn("block w-full", className)}
      {...props}
    >
      {Array.from({ length: lines }, (_, line) => (
        <span key={line} className="flex h-5 items-center">
          <Skeleton
            className={cn(
              "h-3 w-full",
              line === lines - 1 && lines > 1 && "w-3/5",
              line < lines - 1 && line % 2 === 1 && "w-11/12"
            )}
          />
        </span>
      ))}
    </span>
  )
}

/** Shorter than this, nobody needs to know that something was loading. */
const NOTICED = 260

type SkeletonGroupProps = Omit<React.ComponentProps<"div">, "children"> & {
  loading: boolean
  /** What is on its way, for screen readers: "Loading people". */
  label: string
  /** The skeleton: Skeleton and SkeletonText in the layout of what they stand for. */
  fallback: React.ReactNode
  /** What has been loaded. It is rendered only when `loading` is over. */
  children?: React.ReactNode
}

/**
 * Shows the skeleton, and then what it stood for. One light passes over the whole group while it
 * loads, and with its last pass the real content comes out behind it.
 */
function SkeletonGroup({
  loading,
  label,
  fallback,
  className,
  children,
  ...props
}: SkeletonGroupProps) {
  const root = React.useRef<HTMLDivElement>(null)
  const began = React.useRef(0)
  const height = React.useRef(0)
  const [was, setWas] = React.useState(loading)
  const [sweeping, setSweeping] = React.useState(false)
  if (was !== loading) {
    setWas(loading)
    setSweeping(!loading)
  }
  useSkeletonLight(root, loading)

  React.useLayoutEffect(() => {
    const element = root.current
    if (!element) return
    if (loading) {
      began.current = performance.now()
      const observer = new ResizeObserver(() => {
        height.current = element.offsetHeight
      })
      observer.observe(element)
      return () => observer.disconnect()
    }
    if (!sweeping) return
    if (performance.now() - began.current < NOTICED || prefersReducedMotion()) {
      setSweeping(false)
      return
    }
    // The skeleton has the size of the content, more or less. The rest is made up on the spring
    const from = height.current
    const to = element.offsetHeight
    if (from && Math.abs(from - to) > 1) {
      const motion = springTo(element, { height: [`${from}px`, `${to}px`] })
      return () => motion.cancel()
    }
  }, [loading, sweeping])

  return (
    <div
      ref={root}
      data-slot="skeleton-group"
      aria-busy={loading || undefined}
      className={cn(
        "relative grid grid-cols-[minmax(0,1fr)]",
        sweeping && "mystic-sweeping",
        className
      )}
      onAnimationEnd={(event) => {
        if (event.animationName === "mystic-sweep") setSweeping(false)
      }}
      {...props}
    >
      <span role="status" className="sr-only">
        {loading ? label : null}
      </span>
      {loading || sweeping ? (
        <div
          key="skeleton"
          inert
          // Both lie in one cell, so they cover each other whatever padding the group has
          className={cn(
            "col-start-1 row-start-1 min-w-0",
            sweeping
              ? "mystic-swept-out h-0"
              : // What is there at once does not flash a skeleton first
                "transition-opacity delay-150 duration-300 starting:opacity-0"
          )}
        >
          {fallback}
        </div>
      ) : null}
      {loading ? null : (
        <div
          key="content"
          className={cn(
            "col-start-1 row-start-1 min-w-0",
            sweeping && "mystic-swept-in"
          )}
        >
          {children}
        </div>
      )}
    </div>
  )
}

/** How far down the light has come when it is this far to the right: it leans a little. */
const LEAN = 0.3

/** Tells every piece in the element where it lies, and starts them all together, so one light passes. */
function useSkeletonLight(
  ref: React.RefObject<HTMLElement | null>,
  active: boolean
) {
  React.useLayoutEffect(() => {
    const element = ref.current
    if (!element || !active) return
    const lay = () => {
      const around = element.getBoundingClientRect()
      const span = around.width + around.height * LEAN
      element
        .querySelectorAll<HTMLElement>("[data-slot=skeleton]")
        .forEach((piece) => {
          const { left, top } = piece.getBoundingClientRect()
          const at = left - around.left + (top - around.top) * LEAN
          piece.style.setProperty("--at", at.toFixed(1))
          piece.style.setProperty("--span", span.toFixed(1))
          piece
            .getAnimations({ subtree: true })
            .forEach((animation) => (animation.startTime = 0))
        })
    }
    const observer = new ResizeObserver(lay)
    observer.observe(element)
    lay()
    return () => observer.disconnect()
  }, [ref, active])
}

export {
  Skeleton,
  SkeletonGroup,
  SkeletonText,
  useSkeletonLight,
  type SkeletonGroupProps,
  type SkeletonProps,
  type SkeletonTextProps,
}
