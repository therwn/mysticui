"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { prefersReducedMotion, springTo } from "@/lib/mystic-motion"

type SplitterProps = Omit<
  React.ComponentProps<"div">,
  "children" | "aria-label"
> & {
  /** Names the handle for screen readers, such as "Width of the list". */
  label: string
  /** The two parts. For three, put a Splitter into one of them. */
  children: [start: React.ReactNode, end: React.ReactNode]
  /** `vertical` puts one part above the other. Give it a height then. */
  orientation?: "horizontal" | "vertical"
  /** How much of the room the first part has, from 0 to 100. */
  size?: number
  defaultSize?: number
  /** Called all the way while it is dragged. */
  onSizeChange?: (size: number) => void
  /** Called once, when it is let go. Save here. */
  onSizeCommitted?: (size: number) => void
  /** The least room each part needs, in pixels. Side by side with less than both, they lie below each other. */
  minStart?: number
  minEnd?: number
  /** The first part can be folded away: pulled to its edge, or with Enter. Its size is 0 then. */
  collapsible?: boolean
  /** Draws a hairline between the parts, for two parts that share one surface. */
  line?: boolean
}

/** Two parts that share the room. The handle between them follows the finger, and gives way a little at its end. */
function Splitter({
  label,
  children: [start, end],
  orientation = "horizontal",
  size,
  defaultSize = 50,
  onSizeChange,
  onSizeCommitted,
  minStart = 160,
  minEnd = 160,
  collapsible = false,
  line = false,
  className,
  style,
  ...props
}: SplitterProps) {
  const id = React.useId()
  const area = React.useRef<HTMLDivElement>(null)
  const first = React.useRef<HTMLDivElement>(null)
  const handle = React.useRef<HTMLDivElement>(null)
  const [inner, setInner] = React.useState(defaultSize)
  const [stacked, setStacked] = React.useState(false)
  const current = size ?? inner
  const folded = collapsible && current === 0 && !stacked
  const vertical = orientation === "vertical"
  // Only for the first paint. From then on the size is written by hand, or a render would undo the drag
  const [begin] = React.useState(() => ({
    "--mystic-spot-0": current / 100,
    "--least": collapsible && current === 0 ? "0px" : `${minStart}px`,
  }))
  /** Where it goes back to when it is folded out. */
  const wide = React.useRef(current || defaultSize || 50)
  const shown = React.useRef(current)
  const settling = React.useRef<Animation>(null)
  const held = React.useRef<{ from: number; at: number; moved: boolean }>(null)

  const lengthOf = (element: HTMLElement | null) => {
    if (!element) return 0
    const { width, height } = getComputedStyle(element)
    return parseFloat(vertical ? height : width) || 0
  }

  /** Writes a size in percent, and how many pixels it is pulled beyond that. */
  const write = (next: number, beyond = 0) => {
    const element = area.current
    if (!element) return
    shown.current = next
    element.style.setProperty("--mystic-spot-0", String(next / 100))
    element.style.setProperty("--least", next === 0 ? "0px" : `${minStart}px`)
    element.style.setProperty("--mystic-lag-0", String(beyond))
  }

  /** The same, but the way there is on the spring. */
  const glide = (next: number) => {
    const element = area.current
    if (!element) return
    const from = lengthOf(first.current)
    settling.current?.cancel()
    write(next)
    const away = from - lengthOf(first.current)
    if (Math.abs(away) < 0.5 || prefersReducedMotion()) return
    settling.current = springTo(element, { "--mystic-lag-0": [away, 0] })
  }

  const change = (next: number) => {
    const said = round(next)
    if (said) wide.current = said
    if (said === current) return
    setInner(said)
    onSizeChange?.(said)
  }

  // Somebody else has set it
  React.useLayoutEffect(() => {
    if (!held.current && round(shown.current) !== current) glide(current)
  })

  React.useLayoutEffect(() => {
    const element = area.current
    if (!element || vertical) return
    const observer = new ResizeObserver(() =>
      setStacked(element.clientWidth < minStart + minEnd)
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [vertical, minStart, minEnd])

  /** The nearest size that leaves both parts enough, in percent, and what is missing to where it was wanted. */
  function sizeAt(pixels: number) {
    const all = lengthOf(area.current) - lengthOf(handle.current)
    const most = Math.max(all - minEnd, minStart)
    const kept = Math.min(Math.max(pixels, minStart), most)
    return { kept: all > 0 ? (kept / all) * 100 : 0, beyond: pixels - kept }
  }

  function step(next: number) {
    glide(next)
    change(next)
    onSizeCommitted?.(round(next))
  }

  function onKeyDown(event: React.KeyboardEvent) {
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
    const more = vertical ? "ArrowDown" : rtl ? "ArrowLeft" : "ArrowRight"
    const less = vertical ? "ArrowUp" : rtl ? "ArrowRight" : "ArrowLeft"
    const far = event.shiftKey ? 80 : 16
    const all = lengthOf(area.current) - lengthOf(handle.current)
    const now = (shown.current / 100) * all
    let next: number | undefined
    if (event.key === more)
      next = folded ? wide.current : sizeAt(now + far).kept
    if (event.key === less) {
      const least = sizeAt(now - far).kept
      next = folded || (collapsible && least > shown.current - 0.01) ? 0 : least
    }
    if (event.key === "Home") next = collapsible ? 0 : sizeAt(0).kept
    if (event.key === "End") next = sizeAt(all).kept
    if (event.key === "Enter" && collapsible) next = folded ? wide.current : 0
    if (next === undefined) return
    event.preventDefault()
    if (Math.abs(next - shown.current) > 0.01) step(next)
  }

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.button) return
    held.current = {
      from: lengthOf(first.current),
      at: vertical ? event.clientY : event.clientX,
      moved: false,
    }
    event.currentTarget.setPointerCapture(event.pointerId)
    event.currentTarget.dataset.held = ""
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const hold = held.current
    if (!hold) return
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
    const way = (vertical ? event.clientY : event.clientX) - hold.at
    if (!hold.moved && Math.abs(way) < 2) return
    // Wherever it was on its way, the finger has it now
    if (!hold.moved) settling.current?.cancel()
    hold.moved = true
    const pixels = hold.from + (rtl && !vertical ? -way : way)
    const { kept, beyond } = sizeAt(pixels)
    if (collapsible) {
      const fold = pixels < minStart / 2
      // It folds and unfolds by itself. In between, the handle waits for the finger
      if (fold !== (shown.current === 0)) {
        glide(fold ? 0 : kept)
        return change(fold ? 0 : kept)
      }
      if (fold) return
    }
    // What is still missing from the last jump runs out on the spring meanwhile
    write(kept, Math.sign(beyond) * 14 * (1 - Math.exp(-Math.abs(beyond) / 40)))
    change(kept)
  }

  function onRelease(event: React.PointerEvent<HTMLDivElement>) {
    const hold = held.current
    held.current = null
    delete event.currentTarget.dataset.held
    if (!hold?.moved) return
    glide(shown.current)
    onSizeCommitted?.(round(shown.current))
  }

  const part =
    "grid min-h-0 min-w-0 grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)]"
  const room = "(100% - var(--handle))"

  return (
    <div
      ref={area}
      data-slot="splitter"
      data-orientation={orientation}
      data-stacked={stacked ? "" : undefined}
      className={cn(
        "group/splitter flex min-h-0 min-w-0",
        // Below each other, each part is as high as what is in it
        vertical
          ? "h-full flex-col"
          : "data-stacked:h-auto! data-stacked:flex-col",
        line
          ? "[--handle:1px]"
          : "data-stacked:gap-(--mystic-gap) [--handle:var(--mystic-gap)]",
        className
      )}
      style={{ ...style, ...begin } as React.CSSProperties}
      {...props}
    >
      <div
        ref={first}
        id={`${id}-start`}
        data-slot="splitter-start"
        inert={folded}
        style={{
          [vertical ? "height" : "width"]:
            `max(0px, clamp(var(--least), ${room} * var(--mystic-spot-0), ${room} - ${minEnd}px) + var(--mystic-lag-0) * 1px)`,
        }}
        className={cn(
          "flex shrink-0 overflow-clip transition-opacity duration-200 group-data-stacked/splitter:w-full!",
          // Folding, it goes out at the edge as it is
          vertical ? "flex-col justify-end" : "justify-end",
          // The tray and the focus of what is in it reach out a little
          !line && "[overflow-clip-margin:4px]",
          folded && "opacity-0"
        )}
      >
        <div
          className={cn(part, "w-full shrink-0", vertical && "h-full")}
          style={{ [vertical ? "minHeight" : "minWidth"]: minStart }}
        >
          {start}
        </div>
      </div>
      <div
        ref={handle}
        data-slot="splitter-handle"
        role="separator"
        tabIndex={stacked ? -1 : 0}
        aria-label={label}
        aria-orientation={vertical ? "horizontal" : "vertical"}
        aria-controls={`${id}-start`}
        aria-valuenow={Math.round(current)}
        aria-valuemin={0}
        aria-valuemax={100}
        // In a drawer, a drag on it moves the handle and not the drawer
        data-base-ui-swipe-ignore=""
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onRelease}
        onPointerCancel={onRelease}
        onDoubleClick={() => step(defaultSize)}
        className={cn(
          "group/handle relative z-1 grid shrink-0 touch-none grid-cols-[100%] grid-rows-[100%] place-items-center outline-0 select-none [-webkit-tap-highlight-color:transparent]",
          // The part that can be taken is wider than what is seen
          "after:absolute",
          vertical
            ? "h-(--handle) cursor-row-resize after:inset-x-0 after:-inset-y-1.5 pointer-coarse:after:-inset-y-4"
            : "w-(--handle) cursor-col-resize after:inset-y-0 after:-inset-x-1.5 pointer-coarse:after:-inset-x-4",
          stacked && (line ? "pointer-events-none h-px! w-full!" : "hidden")
        )}
      >
        {line ? (
          <span className="absolute inset-0 bg-(--mystic-edge-hover)" />
        ) : null}
        <span
          className={cn(
            "relative rounded-full outline-0 outline-offset-3 outline-(--mystic-ring) transition-[scale,background-color] duration-(--mystic-duration) ease-mystic group-focus-visible/handle:outline-2 motion-reduce:transition-none forced-colors:bg-[ButtonText]",
            // Opaque, or the hairline would be seen through it
            "bg-[color-mix(in_srgb,var(--mystic-ink)_22%,var(--mystic-card))] group-hover/handle:bg-[color-mix(in_srgb,var(--mystic-ink)_42%,var(--mystic-card))] group-data-held/handle:bg-[color-mix(in_srgb,var(--mystic-ink)_42%,var(--mystic-card))]",
            vertical
              ? "h-1 w-7 group-data-held/handle:scale-x-150"
              : "h-7 w-1 group-data-held/handle:scale-y-150",
            // An odd number, to lie in the middle of the hairline
            line && (vertical ? "h-1.25" : "w-1.25"),
            stacked && "hidden"
          )}
        />
      </div>
      <div data-slot="splitter-end" className={cn(part, "flex-1")}>
        {end}
      </div>
    </div>
  )
}

/** One place behind the point is less than a pixel, also on a wide screen. */
const round = (size: number) => Math.round(size * 10) / 10

export { Splitter, type SplitterProps }
