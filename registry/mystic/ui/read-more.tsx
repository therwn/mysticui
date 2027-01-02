"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { prefersReducedMotion, springAlong } from "@/lib/mystic-motion"
import { ChevronDownIcon } from "@/components/mystic/icons"

type ReadMoreProps = Omit<React.ComponentProps<"div">, "onToggle"> & {
  /** How many lines are there from the start. */
  lines?: number
  moreText?: string
  lessText?: string
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

/** The start of a long text. The rest grows out of the last line, and what is short enough gets no button. */
function ReadMore({
  lines = 4,
  moreText = "Read more",
  lessText = "Read less",
  defaultOpen = false,
  onOpenChange,
  className,
  children,
  ...props
}: ReadMoreProps) {
  const id = React.useId()
  const root = React.useRef<HTMLDivElement>(null)
  const box = React.useRef<HTMLDivElement>(null)
  const text = React.useRef<HTMLDivElement>(null)
  const stop = React.useRef<() => void>(null)
  const seen = React.useRef({ height: 0, at: 0, speed: 0 })
  const [open, setOpen] = React.useState(defaultOpen)
  /** Until it has been measured, there is more. That is why it was put in here. */
  const [long, setLong] = React.useState(true)

  React.useLayoutEffect(() => {
    const [area, content] = [box.current, text.current]
    if (!area || !content) return
    const look = () => {
      const line = parseFloat(getComputedStyle(area).lineHeight) || 24
      // One line more than there is room for is no reason to press anything
      setLong(content.offsetHeight > line * (lines + 1.5))
    }
    look()
    const observer = new ResizeObserver(look)
    observer.observe(content)
    return () => observer.disconnect()
  }, [lines])

  function turn(next: boolean) {
    const [area, content] = [box.current, text.current]
    if (!area || !content || next === open) return
    const line = parseFloat(getComputedStyle(area).lineHeight) || 24
    const from = area.offsetHeight
    const full = content.offsetHeight
    const to = next ? full : line * lines
    stop.current?.()
    // Pressed again halfway, it goes on with the speed it has
    const speed = area.dataset.moving === undefined ? 0 : seen.current.speed
    seen.current = { height: from, at: performance.now(), speed }
    setOpen(next)
    onOpenChange?.(next)
    area.dataset.moving = ""
    stop.current = springAlong(
      area,
      (at) => {
        const height = from + (to - from) * at
        const [last, now] = [seen.current, performance.now()]
        if (now > last.at)
          seen.current = {
            height,
            at: now,
            speed: (height - last.height) / (now - last.at),
          }
        area.style.height = `${height}px`
        // As much as is hidden dissolves, up to a good line. So no line is ever cut through
        area.style.setProperty(
          "--soft",
          `${Math.min(Math.max((full - height) / (line * 1.25), 0), 1)}`
        )
      },
      () => {
        area.style.height = ""
        area.style.removeProperty("--soft")
        delete area.dataset.moving
      },
      to === from ? 0 : speed / (to - from)
    )
    // Whoever has read to the end would be left somewhere below
    if (!next && root.current && root.current.getBoundingClientRect().top < 0)
      root.current.scrollIntoView({
        block: "start",
        behavior: prefersReducedMotion() ? "auto" : "smooth",
      })
  }
  React.useEffect(() => () => stop.current?.(), [])

  return (
    <div
      ref={root}
      data-slot="read-more"
      className={cn("scroll-mt-20 text-start", className)}
      {...props}
    >
      <div
        ref={box}
        id={id}
        style={{ "--lines": lines } as React.CSSProperties}
        // Something further down has the keyboard, so it has to be seen
        onFocus={(event) => {
          const area = event.currentTarget.getBoundingClientRect()
          if (event.target.getBoundingClientRect().bottom > area.bottom)
            turn(true)
        }}
        className={cn(
          // The last line that is seen dissolves, for as long as there is more below it
          "overflow-clip [--soft:0] data-moving:[mask-image:linear-gradient(#000_calc(100%-var(--soft)*1.25lh),transparent_calc(100%+1px))]",
          long &&
            !open &&
            "h-[calc(var(--lines)*1lh)] [--soft:1] [mask-image:linear-gradient(#000_calc(100%-1.25lh),transparent)]"
        )}
      >
        <div ref={text}>{children}</div>
      </div>
      {long ? (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => turn(!open)}
          className="relative mt-2 flex cursor-pointer items-center gap-1 rounded-(--mystic-radius-key) text-sm/5 font-medium text-mystic-ink outline-0 outline-offset-4 outline-(--mystic-ring) select-none [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 pointer-coarse:after:absolute pointer-coarse:after:-inset-3"
        >
          <span className="grid text-start *:col-start-1 *:row-start-1 *:transition-opacity *:duration-200 motion-reduce:*:transition-none">
            <span className={open ? "opacity-0" : undefined} aria-hidden={open}>
              {moreText}
            </span>
            <span
              className={open ? undefined : "opacity-0"}
              aria-hidden={!open}
            >
              {lessText}
            </span>
          </span>
          <ChevronDownIcon
            className={cn(
              "size-4.5 shrink-0 text-mystic-mute transition-[rotate] [transition-duration:calc(var(--mystic-duration)*var(--mystic-icons,1))] ease-mystic motion-reduce:transition-none",
              open && "rotate-180"
            )}
          />
        </button>
      ) : null}
    </div>
  )
}

export { ReadMore, type ReadMoreProps }
