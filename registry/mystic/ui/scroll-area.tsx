"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { pullAlong, ScrollBar } from "@/components/mystic/list"

type ScrollAreaProps = Omit<React.ComponentProps<"div">, "aria-label"> & {
  /** Says what is in it. Read out when the keyboard comes to it. */
  label: string
  /** `horizontal` for a row that goes on at its end. */
  orientation?: "vertical" | "horizontal"
  /** Shows the bar only while the pointer is over it or it is moving. */
  quiet?: boolean
  /** Applies to the area. Give it its height here, such as `max-h-80`. */
  className?: string
  /** Applies to the part that scrolls: the padding and the layout of what is in it. */
  contentClassName?: string
}

/** What does not fit dissolves at the end, and a thin bar says that there is more. */
function ScrollArea({
  label,
  orientation = "vertical",
  quiet,
  className,
  contentClassName,
  children,
  ref,
  ...props
}: ScrollAreaProps) {
  const part = React.useRef<HTMLDivElement>(null)
  React.useImperativeHandle(ref, () => part.current!)
  const [scrolls, setScrolls] = React.useState(false)
  const sideways = orientation === "horizontal"

  React.useEffect(() => {
    const element = part.current
    const inside = element?.firstElementChild
    if (!element || !inside) return
    const observer = new ResizeObserver(() => {
      setScrolls(
        sideways
          ? element.scrollWidth > element.clientWidth + 1
          : element.scrollHeight > element.clientHeight + 1
      )
    })
    observer.observe(element)
    observer.observe(inside)
    return () => observer.disconnect()
  }, [sideways])

  return (
    <div
      data-slot="scroll-area"
      className={cn(
        "relative flex min-h-0 min-w-0 flex-col rounded-[inherit]",
        className
      )}
    >
      <div
        ref={part}
        // Something that cannot scroll is no stop for the keyboard
        tabIndex={scrolls ? 0 : undefined}
        role={scrolls ? "region" : undefined}
        aria-label={scrolls ? label : undefined}
        className={cn(
          "min-h-0 rounded-[inherit] outline-offset-[-2px] outline-(--mystic-ring) [scrollbar-width:none] focus-visible:outline-2",
          sideways
            ? "mystic-fade-sides overflow-x-auto overflow-y-hidden overscroll-x-contain"
            : "overflow-y-auto overscroll-contain [mask-image:linear-gradient(transparent,#000_var(--above,0px),#000_calc(100%-var(--below,0px)),transparent)]"
        )}
        {...props}
      >
        <div
          data-slot="scroll-area-content"
          className={cn(sideways && "w-max min-w-full", contentClassName)}
        >
          {children}
        </div>
      </div>
      <ScrollBar quiet={quiet} sideways={sideways} />
    </div>
  )
}

/**
 * The bar of the whole page, instead of that of the browser. Put it once at the end of the body, in the root layout.
 * It takes the color of the words beside it, so it can be seen on a dark section and on a light one. The page itself
 * scrolls as always. On touch and in high contrast, the bar of the device stays.
 */
function PageScrollBar({ className }: { className?: string }) {
  const bar = React.useRef<HTMLDivElement>(null)
  const thumb = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const track = bar.current
    const grip = thumb.current
    const page = document.scrollingElement
    if (!track || !grip || !page) return
    let frame = 0

    const place = () => {
      frame = 0
      const view = page.clientHeight
      const hidden = page.scrollHeight - view
      track.toggleAttribute("data-scrolls", hidden > 1)
      if (hidden <= 1) return
      const room = view - 12
      const size = Math.max(48, (room * view) / page.scrollHeight)
      const at = Math.min(Math.max(page.scrollTop / hidden, 0), 1)
      const top = 6 + at * (room - size)
      grip.style.height = `${size}px`
      grip.style.translate = `0 ${top}px`
      const { left, right } = track.getBoundingClientRect()
      const beside = document
        .elementsFromPoint((left + right) / 2, top + size / 2)
        .find((one) => !track.contains(one))
      if (beside) track.style.color = getComputedStyle(beside).color
    }
    const later = () => {
      frame ||= requestAnimationFrame(place)
    }

    place()
    const sizes = new ResizeObserver(later)
    sizes.observe(page)
    sizes.observe(document.body)
    window.addEventListener("scroll", later, { passive: true })
    window.addEventListener("resize", later)
    return () => {
      cancelAnimationFrame(frame)
      sizes.disconnect()
      window.removeEventListener("scroll", later)
      window.removeEventListener("resize", later)
    }
  }, [])

  return (
    <div
      ref={bar}
      data-slot="page-scroll-bar"
      aria-hidden="true"
      onMouseDown={(event) => event.preventDefault()}
      onPointerDown={(event) => {
        const page = document.scrollingElement
        if (event.button || !bar.current || !thumb.current || !page) return
        event.preventDefault()
        pullAlong(bar.current, thumb.current, page, event.nativeEvent)
      }}
      className={cn(
        "group/bar invisible fixed inset-y-0 end-0 z-40 w-4 touch-none select-none data-scrolls:visible pointer-coarse:hidden forced-colors:hidden print:hidden",
        className
      )}
    >
      <div
        ref={thumb}
        className="absolute end-1 top-0 w-1.5 rounded-full bg-[var(--mystic-bar-page,currentColor)] opacity-45 transition-[width,opacity,background-color] duration-200 group-hover/bar:w-2 group-hover/bar:opacity-80 group-data-held/bar:w-2 group-data-held/bar:opacity-80 motion-reduce:transition-none"
      />
    </div>
  )
}

export { PageScrollBar, ScrollArea, type ScrollAreaProps }
