"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { follow, type Part } from "@/lib/mystic-glide"
import { prefersReducedMotion } from "@/lib/mystic-motion"
import { Button } from "@/components/mystic/button"
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/mystic/icons"

type CarouselProps = Omit<React.ComponentProps<"div">, "aria-label"> & {
  /** Names it for screen readers, such as "Photos of the room". */
  label: string
  /** One element for each slide. */
  children: React.ReactNode
  /** Where it stands, counted from 0. */
  value?: number
  defaultValue?: number
  onValueChange?: (value: number) => void
  /** Applies to every slide. Its width: `basis-full`, or `basis-4/5 sm:basis-1/2` to show the next one too. */
  slideClassName?: string
  /** What stands in the middle below the slides: a dot for each place, or two buttons. */
  controls?: "dots" | "arrows"
  previousLabel?: string
  nextLabel?: string
  /** Where it stands, in words. It is read out, and names the dots. */
  placeText?: (place: number, count: number) => string
}

/** Slides side by side. Swiped, dragged, or moved with the dots or two buttons below, and each one pulls the next one in. */
function Carousel({
  label,
  children,
  value,
  defaultValue = 0,
  onValueChange,
  slideClassName = "basis-full",
  controls = "dots",
  previousLabel = "Previous",
  nextLabel = "Next",
  placeText = (place, count) => `${place} of ${count}`,
  className,
  ...props
}: CarouselProps) {
  const slides = React.Children.toArray(children)
  const track = React.useRef<HTMLDivElement>(null)
  const strip = React.useRef<HTMLDivElement>(null)
  const engine = React.useRef<Engine>(null)
  const [inner, setInner] = React.useState(defaultValue)
  // With several slides in view there are fewer places to stand than slides
  const [places, setPlaces] = React.useState(slides.length)
  const current = Math.min(value ?? inner, Math.max(places - 1, 0))
  const asked = React.useRef(current)

  const arrive = React.useEffectEvent((place: number) => {
    asked.current = place
    if (place === current) return
    setInner(place)
    onValueChange?.(place)
  })
  const start = React.useEffectEvent(() => current)

  React.useLayoutEffect(() => {
    const element = track.current
    if (!element) return
    const running = createEngine(element, start(), {
      onPlaces: setPlaces,
      onPlace: (place) => arrive(place),
      onPaint: (at) => {
        if (strip.current) paintDots(strip.current, at)
      },
    })
    engine.current = running
    return () => running.stop()
  }, [slides.length])

  // Somebody else wants it to stand elsewhere
  React.useEffect(() => {
    if (asked.current === current) return
    asked.current = current
    engine.current?.go(current)
  }, [current])

  const go = (place: number) => {
    const next = Math.min(Math.max(place, 0), places - 1)
    if (next === current) return
    asked.current = next
    engine.current?.go(next)
    setInner(next)
    onValueChange?.(next)
    // Somebody else holds the value, and may not have wanted it
    if (value !== undefined)
      requestAnimationFrame(() => engine.current?.go(asked.current))
  }

  return (
    <div
      data-slot="carousel"
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      className={cn("grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3", className)}
      {...props}
    >
      {/* The ring of the focus is out here, because the soft edges would take it away */}
      <div className="min-w-0 rounded-(--mystic-radius-control) outline-0 outline-offset-2 outline-(--mystic-ring) has-[>[data-slot=carousel-track]:focus-visible]:outline-2">
        <div
          ref={track}
          data-slot="carousel-track"
          tabIndex={0}
          // In a drawer, a drag on it moves the slides and not the drawer
          data-base-ui-swipe-ignore=""
          onKeyDown={(event) => {
            if (event.target !== event.currentTarget) return
            const rtl =
              getComputedStyle(event.currentTarget).direction === "rtl"
            const next = {
              ArrowRight: current + (rtl ? -1 : 1),
              ArrowLeft: current + (rtl ? 1 : -1),
              Home: 0,
              End: places - 1,
            }[event.key]
            if (next === undefined) return
            event.preventDefault()
            go(next)
          }}
          className="mystic-fade-sides flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain rounded-[inherit] outline-0 [scrollbar-width:none] data-moving:snap-none data-pulled:cursor-grabbing data-pulled:select-none"
        >
          {slides.map((slide, index) => (
            <div
              key={index}
              data-slot="carousel-slide"
              role="group"
              aria-roledescription="slide"
              aria-label={placeText(index + 1, slides.length)}
              className={cn(
                "grid min-w-0 shrink-0 snap-start grid-cols-[minmax(0,1fr)]",
                slideClassName
              )}
            >
              {slide}
            </div>
          ))}
        </div>
      </div>
      {places > 1 ? (
        <div className="flex justify-center">
          <span role="status" className="sr-only">
            {placeText(current + 1, places)}
          </span>
          {controls === "dots" ? (
            <Dots
              count={places}
              current={current}
              strip={strip}
              nameOf={(place) => placeText(place + 1, places)}
              onPick={go}
            />
          ) : (
            <div className="flex gap-(--mystic-gap)">
              <Button
                size="sm"
                variant="secondary"
                aria-label={previousLabel}
                icon={<ChevronLeftIcon className="rtl:-scale-x-100" />}
                disabled={current === 0}
                focusableWhenDisabled
                onClick={() => go(current - 1)}
              />
              <Button
                size="sm"
                variant="secondary"
                aria-label={nextLabel}
                icon={<ChevronRightIcon className="rtl:-scale-x-100" />}
                disabled={current === places - 1}
                focusableWhenDisabled
                onClick={() => go(current + 1)}
              />
            </div>
          )}
        </div>
      ) : null}
    </div>
  )
}

/** So many dots are seen at once. With more places, the strip moves on below the mark. */
const seenDots = 7

/** One dot for each place. The mark stretches from one to the next. With the keyboard, the arrow keys on the slides do the same. */
function Dots({
  count,
  current,
  strip,
  nameOf,
  onPick,
}: {
  count: number
  current: number
  strip: React.RefObject<HTMLDivElement | null>
  nameOf: (place: number) => string
  onPick: (place: number) => void
}) {
  // More or fewer places than before, and the first paint
  React.useLayoutEffect(() => {
    const element = strip.current
    if (element) paintDots(element, Number(element.dataset.at ?? current))
  }, [count, current, strip])

  return (
    <div
      className="flex h-(--mystic-height-small) items-center overflow-x-clip [--dot:1.125rem] pointer-coarse:[--dot:1.5rem]"
      style={{ width: `calc(var(--dot) * ${Math.min(count, seenDots)})` }}
    >
      <div
        ref={strip}
        data-slot="carousel-dots"
        className="relative flex shrink-0 translate-x-[calc(var(--shift,0)*var(--dot)*-1)] items-center rtl:translate-x-[calc(var(--shift,0)*var(--dot))]"
      >
        {Array.from({ length: count }, (_, place) => (
          <button
            key={place}
            type="button"
            tabIndex={-1}
            aria-label={nameOf(place)}
            aria-current={place === current || undefined}
            onClick={() => onPick(place)}
            className="group/dot relative grid h-6 w-(--dot) shrink-0 cursor-pointer place-items-center outline-none [-webkit-tap-highlight-color:transparent] pointer-coarse:after:absolute pointer-coarse:after:-inset-y-2.5 pointer-coarse:after:inset-x-0"
          >
            <span className="size-1.5 scale-(--near,1) rounded-full bg-mystic-ink/25 transition-colors duration-200 group-hover/dot:bg-mystic-ink/55" />
          </button>
        ))}
        <span
          aria-hidden="true"
          data-slot="carousel-mark"
          className="pointer-events-none absolute start-[calc((var(--dot)-.375rem)/2+var(--from,0)*var(--dot))] h-1.5 w-[calc(.375rem+(var(--to,0)-var(--from,0))*var(--dot))] rounded-full bg-mystic-ink forced-colors:bg-[Highlight]"
        />
      </div>
    </div>
  )
}

/** Puts the mark where the slides are, also between two dots. */
function paintDots(strip: HTMLElement, at: number) {
  strip.dataset.at = String(at)
  // The front end goes ahead to the next dot, and the back end is pulled along
  const whole = Math.floor(at)
  const part = at - whole
  strip.style.setProperty("--from", String(whole + Math.max(part * 2 - 1, 0)))
  strip.style.setProperty("--to", String(whole + Math.min(part * 2, 1)))
  const dots = strip.querySelectorAll<HTMLElement>("button")
  const over = dots.length - seenDots
  if (over <= 0) return strip.style.removeProperty("--shift")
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

const sideOf = (track: Element) =>
  getComputedStyle(track).direction === "rtl" ? -1 : 1

type Engine = {
  go: (place: number) => void
  stop: () => void
}

/**
 * The browser scrolls, so a finger and a trackpad feel as they do everywhere. What the buttons and the mouse
 * do is scrolled here, on the same bar. While the slides move, the gaps between them open a little,
 * as if one pulled the next one on a string, and close when they come to rest.
 */
function createEngine(
  track: HTMLElement,
  first: number,
  {
    onPlaces,
    onPlace,
    onPaint,
  }: {
    onPlaces: (count: number) => void
    onPlace: (place: number) => void
    onPaint: (at: number) => void
  }
): Engine {
  const slides = [...track.children] as HTMLElement[]
  const still = prefersReducedMotion()
  /** From right to left, everything is counted down. */
  let side = 1
  const stop = new AbortController()
  const { signal } = stop
  let stops = [0]
  /** Where each slide begins, and how wide it is. */
  let begins: number[] = []
  let widths: number[] = []
  let goal: number | null = null
  let place = first
  const part: Part = { at: 0, speed: 0 }
  /** How far the gaps are open, in pixels. */
  let string = 0
  let seen = 0
  let frame = 0
  let before = 0
  let quiet = 0
  let pull: { from: number; at: number; moved: boolean } | null = null
  /** Where the mouse has been in the last tenth of a second, to know how fast it lets go. */
  let trail: { at: number; time: number }[] = []

  /** As it was measured. A track that has another width since then has not told where it stands yet. */
  let wide = 0

  const now = () => track.scrollLeft * side
  const measure = () => {
    // In a tab that is not shown there is nothing to measure, and it keeps its place
    if (!track.clientWidth) return
    side = sideOf(track)
    wide = track.clientWidth
    const most = track.scrollWidth - track.clientWidth
    const zero = slides[0]?.offsetLeft ?? 0
    stops = []
    widths = slides.map((slide) => slide.offsetWidth)
    begins = slides.map((slide, index) =>
      side === 1
        ? slide.offsetLeft - zero
        : zero + widths[0] - slide.offsetLeft - widths[index]
    )
    for (const at of begins) {
      const kept = Math.min(at, most)
      if (!stops.length || kept - stops[stops.length - 1] > 2) stops.push(kept)
    }
    if (!stops.length) stops = [0]
    place = Math.min(place, stops.length - 1)
    onPlaces(stops.length)
  }
  /** Where it stands among the places, also between two of them. */
  const between = (x: number) => {
    let index = 0
    while (index < stops.length - 1 && stops[index + 1] <= x) index++
    const next = stops[index + 1]
    if (next === undefined) return stops.length - 1
    return index + Math.max((x - stops[index]) / (next - stops[index]), 0)
  }

  const paint = () => {
    const x = now()
    onPaint(between(x))
    const wide = track.clientWidth
    // A slide that lies across an edge goes out softly there, one that fits is left alone
    let near = 0
    let far = 0
    slides.forEach((slide, index) => {
      const moved =
        string < 0.05 ? 0 : ((begins[index] - x) / widths[index]) * string
      slide.style.translate = moved ? `${(moved * side).toFixed(2)}px 0` : ""
      const from = begins[index] - x + moved
      const to = from + widths[index]
      if (from < -1 && to > 1) near = Math.min(-from, to, 56)
      if (from < wide - 1 && to > wide + 1)
        far = Math.min(wide - from, to - wide, 56)
    })
    track.toggleAttribute("data-fading", near + far > 0)
    const [left, right] = side === 1 ? [near, far] : [far, near]
    track.style.setProperty("--left", `${left.toFixed(1)}px`)
    track.style.setProperty("--right", `${right.toFixed(1)}px`)
  }

  const run = (time: number) => {
    const passed = Math.min(Math.max(time - before, 1) / 1000, 0.05)
    before = time
    if (goal !== null && !pull) {
      follow(part, goal, 13, passed)
      if (Math.abs(part.at - goal) < 0.3 && Math.abs(part.speed) < 6) {
        track.scrollLeft = goal * side
        goal = null
        delete track.dataset.moving
      } else track.scrollLeft = part.at * side
    }
    const x = now()
    const speed = (x - seen) / passed
    seen = x
    const wanted = still ? 0 : Math.min(Math.abs(speed) / 90, 22)
    // Opens at once and closes softly
    string +=
      (wanted - string) * (1 - Math.exp(-(wanted > string ? 18 : 9) * passed))
    quiet = Math.abs(speed) < 1 ? quiet + passed : 0
    const at = Math.round(between(x))
    if (goal === null && track.clientWidth === wide && at !== place) {
      place = at
      onPlace(at)
    }
    const calm = goal === null && !pull && quiet > 0.12 && string < 0.05
    if (calm) string = 0
    paint()
    frame = calm ? 0 : requestAnimationFrame(run)
  }
  const wake = () => {
    if (frame) return
    before = performance.now()
    seen = now()
    quiet = 0
    frame = requestAnimationFrame(run)
  }

  const go = (next: number) => {
    // The page can have turned around in the meantime, without a change of size
    if (side !== sideOf(track)) measure()
    place = Math.min(Math.max(next, 0), stops.length - 1)
    const target = stops[place]
    if (still) {
      track.scrollLeft = target * side
      return paint()
    }
    if (goal === null) part.at = now()
    if (goal === null && !pull) part.speed = 0
    goal = target
    track.dataset.moving = ""
    wake()
  }

  measure()
  track.scrollLeft = (stops[place] ?? 0) * side
  paint()

  track.addEventListener("scroll", wake, { signal, passive: true })
  // A finger or a wheel takes over from the spring
  const takeOver = () => {
    if (goal === null) return
    goal = null
    delete track.dataset.moving
  }
  track.addEventListener("wheel", takeOver, { signal, passive: true })
  track.addEventListener("touchstart", takeOver, { signal, passive: true })

  track.addEventListener(
    "pointerdown",
    (event) => {
      if (event.pointerType !== "mouse" || event.button) return
      if (
        (event.target as Element).closest(
          "input, textarea, select, [data-slot=slider]"
        )
      )
        return
      if (side !== sideOf(track)) measure()
      pull = { from: now(), at: event.clientX, moved: false }
      trail = [{ at: event.clientX, time: event.timeStamp }]
    },
    { signal }
  )
  window.addEventListener(
    "pointermove",
    (event) => {
      if (!pull) return
      const way = (event.clientX - pull.at) * side
      trail = trail.filter((one) => event.timeStamp - one.time < 100)
      trail.push({ at: event.clientX, time: event.timeStamp })
      if (!pull.moved) {
        if (Math.abs(way) < 5) return
        pull.moved = true
        goal = null
        part.speed = 0
        pull.from = now()
        pull.at = event.clientX
        track.dataset.moving = track.dataset.pulled = ""
        track.setPointerCapture(event.pointerId)
        wake()
        return
      }
      track.scrollLeft = (pull.from - way) * side
      part.at = now()
    },
    { signal }
  )
  const letGo = (event: PointerEvent) => {
    const hold = pull
    pull = null
    delete track.dataset.pulled
    if (!hold?.moved) return
    // A flick goes one further, a slow drag to the nearest
    const [start] = trail
    const end = trail[trail.length - 1]
    part.speed =
      event.timeStamp - end.time < 60
        ? (((start.at - end.at) * side) / Math.max(end.time - start.time, 8)) *
          1000
        : 0
    const at = between(now())
    const flick = Math.abs(part.speed) > 350
    const next = flick
      ? part.speed > 0
        ? Math.floor(at) + 1
        : Math.ceil(at) - 1
      : Math.round(at)
    const target = Math.min(Math.max(next, 0), stops.length - 1)
    const changed = target !== place
    if (still) {
      delete track.dataset.moving
      go(target)
    } else {
      part.at = now()
      goal = stops[target]
      place = target
      wake()
    }
    if (changed) onPlace(target)
    // The press that ends a drag opens nothing
    const swallow = (event: Event) => {
      event.preventDefault()
      event.stopPropagation()
    }
    track.addEventListener("click", swallow, { capture: true, once: true })
    setTimeout(() => track.removeEventListener("click", swallow, true))
  }
  window.addEventListener("pointerup", letGo, { signal })
  window.addEventListener("pointercancel", letGo, { signal })
  // Pictures and links would be dragged along by the browser
  track.addEventListener("dragstart", (event) => event.preventDefault(), {
    signal,
  })
  // The keyboard goes to something in a slide that is out of sight: the browser scrolls there by itself

  const sizes = new ResizeObserver(() => {
    if (!track.clientWidth) return
    const resized = track.clientWidth !== wide
    measure()
    if (goal !== null) goal = stops[place]
    else if (resized || (!frame && !pull))
      track.scrollLeft = stops[place] * side
    paint()
  })
  sizes.observe(track)
  if (slides[0]) sizes.observe(slides[0])

  return {
    go,
    stop() {
      stop.abort()
      sizes.disconnect()
      cancelAnimationFrame(frame)
      for (const slide of slides) slide.style.translate = ""
    },
  }
}

export { Carousel, type CarouselProps }
