"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { springAlong } from "@/lib/mystic-motion"

type PageDotsProps = Omit<
  React.ComponentProps<"div">,
  "onChange" | "defaultValue" | "children"
> & {
  /** How many there are. */
  count: number
  /** Which one is shown, counted from 0. */
  value?: number
  defaultValue?: number
  /** Without it, and with a `value`, the dots only show the place and cannot be pressed. */
  onValueChange?: (value: number) => void
  /** Names the row for screen readers. */
  label?: string
  /** Names a dot, and says the place. */
  placeText?: (place: number, count: number) => string
}

/** Which one of how many. The mark runs from dot to dot, its front end ahead of its back end. */
function PageDots({
  count,
  value,
  defaultValue = 0,
  onValueChange,
  label = "Pages",
  placeText = (place, count) => `${place} of ${count}`,
  className,
  ...props
}: PageDotsProps) {
  const strip = React.useRef<HTMLDivElement>(null)
  const [inner, setInner] = React.useState(defaultValue)
  const current = Math.min(Math.max(value ?? inner, 0), Math.max(count - 1, 0))
  const fixed = value !== undefined && !onValueChange

  React.useLayoutEffect(() => {
    const element = strip.current
    if (!element) return
    const from = Number(element.dataset.at ?? current)
    if (from === current) return paintDots(element, current)
    const way = current - from
    return springAlong(element, (at) => {
      // Both ends start and arrive together. In between the back one is late, so the mark stretches on its way
      const late = from + way * at ** 2.4
      const ahead = from + way * at
      paintDots(element, ahead, Math.min(late, ahead), Math.max(late, ahead))
    })
  }, [current, count])

  const go = (place: number) => {
    const next = Math.min(Math.max(place, 0), count - 1)
    if (next === current) return
    setInner(next)
    onValueChange?.(next)
  }

  return (
    <div
      data-slot="page-dots"
      role={fixed ? "img" : "group"}
      aria-label={fixed ? `${label}: ${placeText(current + 1, count)}` : label}
      className={cn("flex justify-center", className)}
      onKeyDown={(event) => {
        const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
        const next = {
          ArrowRight: current + (rtl ? -1 : 1),
          ArrowLeft: current + (rtl ? 1 : -1),
          Home: 0,
          End: count - 1,
        }[event.key]
        if (next === undefined || fixed) return
        event.preventDefault()
        go(next)
        strip.current
          ?.querySelectorAll<HTMLElement>("[data-dot]")
          [Math.min(Math.max(next, 0), count - 1)]?.focus()
      }}
      {...props}
    >
      <DotRow
        count={count}
        current={current}
        strip={strip}
        nameOf={(place) => placeText(place + 1, count)}
        onPick={fixed ? undefined : go}
        keys
      />
    </div>
  )
}

/** So many dots are seen at once. With more places, the strip moves on below the mark. */
const seenDots = 7

/** One dot for each place, and the mark on them. Carousel has them too, and moves the mark with its slides. */
function DotRow({
  count,
  current,
  strip,
  nameOf,
  onPick,
  keys = false,
}: {
  count: number
  current: number
  strip: React.RefObject<HTMLDivElement | null>
  nameOf: (place: number) => string
  onPick?: (place: number) => void
  /** Tab stops at the dot that is chosen. In a Carousel the slides have the keys. */
  keys?: boolean
}) {
  // More or fewer places than before, and the first paint
  React.useLayoutEffect(() => {
    const element = strip.current
    if (element) paintDots(element, Number(element.dataset.at ?? current))
  }, [count, current, strip])

  const dot = (
    <span className="size-1.5 scale-(--near,1) rounded-full bg-mystic-ink/25 transition-colors duration-200 group-hover/dot:bg-mystic-ink/55" />
  )
  return (
    <div
      className={cn(
        "flex h-(--mystic-height-small) items-center [--dot:1.125rem] pointer-coarse:[--dot:1.5rem]",
        count > seenDots && "overflow-x-clip"
      )}
      style={{ width: `calc(var(--dot) * ${Math.min(count, seenDots)})` }}
    >
      <div
        ref={strip}
        data-slot="page-dots-strip"
        className="relative flex shrink-0 translate-x-[calc(var(--shift,0)*var(--dot)*-1)] items-center rtl:translate-x-[calc(var(--shift,0)*var(--dot))]"
      >
        {Array.from({ length: count }, (_, place) =>
          onPick ? (
            <button
              key={place}
              type="button"
              data-dot=""
              tabIndex={keys && place === current ? 0 : -1}
              aria-label={nameOf(place)}
              aria-current={place === current || undefined}
              onClick={() => onPick(place)}
              className="group/dot relative grid h-6 w-(--dot) shrink-0 cursor-pointer place-items-center rounded-full outline-0 outline-(--mystic-ring) [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 pointer-coarse:after:absolute pointer-coarse:after:-inset-y-2.5 pointer-coarse:after:inset-x-0"
            >
              {dot}
            </button>
          ) : (
            <span
              key={place}
              data-dot=""
              className="grid h-6 w-(--dot) shrink-0 place-items-center"
            >
              {dot}
            </span>
          )
        )}
        <span
          aria-hidden="true"
          data-slot="page-dots-mark"
          className="pointer-events-none absolute start-[calc((var(--dot)-.375rem)/2+var(--from,0)*var(--dot))] h-1.5 w-[calc(.375rem+(var(--to,0)-var(--from,0))*var(--dot))] rounded-full bg-mystic-ink forced-colors:bg-[Highlight]"
        />
      </div>
    </div>
  )
}

/** Puts the mark at a place, also between two dots. Without its two ends, the front one goes ahead to the next dot. */
function paintDots(
  strip: HTMLElement,
  at: number,
  start = Math.floor(at) + Math.max((at - Math.floor(at)) * 2 - 1, 0),
  end = Math.floor(at) + Math.min((at - Math.floor(at)) * 2, 1)
) {
  strip.dataset.at = String(at)
  strip.style.setProperty("--from", String(start))
  strip.style.setProperty("--to", String(end))
  const dots = strip.querySelectorAll<HTMLElement>("[data-dot]")
  const over = dots.length - seenDots
  if (over <= 0) {
    strip.style.removeProperty("--shift")
    for (const dot of dots) dot.style.cssText = ""
    return
  }
  const shift = Math.min(Math.max(at - (seenDots - 1) / 2, 0), over)
  strip.style.setProperty("--shift", shift.toFixed(3))
  // Where there are more, the last dots get smaller and are gone before they leave the strip
  dots.forEach((dot, place) => {
    const from = place - shift
    const edge = (inside: number, more: number) =>
      1 - (1 - Math.min(Math.max((inside + 1) / 2, 0), 1)) * Math.min(more, 1)
    const near = Math.min(
      edge(from, shift),
      edge(seenDots - 1 - from, over - shift)
    )
    dot.style.setProperty("--near", near.toFixed(3))
    dot.style.visibility = near < 0.05 ? "hidden" : ""
  })
}

export { DotRow, PageDots, paintDots, type PageDotsProps }
