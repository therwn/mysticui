"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { keepSpeed } from "@/lib/mystic-motion"

/** One patch slides from row to row, so the eye follows it. Pass what is highlighted, in any form. */
function Highlight({ item }: { item: unknown }) {
  React.useEffect(keepSpeed, [])
  const patch = React.useRef<HTMLDivElement>(null)
  // A row that was only just drawn is marked a moment after the list has said which one it is
  const [late, setLate] = React.useState(0)
  /** A key is held down. It goes at once then, because sliding would leave it rows behind. */
  const hurry = React.useRef(false)

  React.useEffect(() => {
    let last = 0
    const press = ({ repeat, timeStamp }: KeyboardEvent) => {
      hurry.current = repeat || timeStamp - last < 150
      last = timeStamp
    }
    const point = ({ movementX, movementY }: PointerEvent) => {
      // A list that scrolls under a pointer at rest sends these too
      if (movementX || movementY) hurry.current = false
    }
    document.addEventListener("keydown", press, true)
    document.addEventListener("pointermove", point, true)
    return () => {
      document.removeEventListener("keydown", press, true)
      document.removeEventListener("pointermove", point, true)
    }
  }, [])

  React.useLayoutEffect(() => {
    const element = patch.current
    const find = (state: string) =>
      element?.parentElement?.querySelector<HTMLElement>(`[data-${state}]`)
    // A row stays marked while the menu beside it is open
    const target = find("highlighted") ?? find("popup-open")
    if (!element) return
    const marks = new MutationObserver(() => {
      const next = find("highlighted")
      if (next && next !== target) setLate((late) => late + 1)
    })
    if (element.parentElement)
      marks.observe(element.parentElement, {
        subtree: true,
        childList: true,
        attributeFilter: ["data-highlighted"],
      })
    if (!target) {
      // The pointer may only be crossing a line or a heading, on its way to the next row
      const timer = setTimeout(() => {
        element.style.opacity = "0"
      }, 160)
      return () => {
        clearTimeout(timer)
        marks.disconnect()
      }
    }
    let placed = ""
    const place = () => {
      const top = topOf(target, element.offsetParent)
      placed = `${top}/${target.offsetHeight}`
      element.style.translate = `0 ${top}px`
      element.style.height = `${target.offsetHeight}px`
    }
    const jump = () => {
      element.style.transition = "none"
      place()
      void element.offsetWidth
      element.style.transition = ""
    }
    // It slides from wherever it can still be seen. Out of sight, it moves first and then appears
    if (hurry.current || getComputedStyle(element).opacity === "0") jump()
    place()
    element.style.opacity = "1"
    // A list that has just opened may not have its width yet, and its rows are higher until then
    const observer = new ResizeObserver(() => {
      // It was taken out of the list, and is nowhere
      if (!target.isConnected) return
      const top = topOf(target, element.offsetParent)
      if (placed !== `${top}/${target.offsetHeight}`) jump()
    })
    observer.observe(target)
    if (element.parentElement) observer.observe(element.parentElement)
    return () => {
      marks.disconnect()
      observer.disconnect()
    }
  }, [item, late])

  return (
    <div
      ref={patch}
      aria-hidden="true"
      data-slot="list-highlight"
      className="mystic-highlight pointer-events-none absolute inset-x-1 top-0 rounded-(--mystic-radius-button) opacity-0 transition-[translate,height,left,right,opacity] duration-(--mystic-duration-fast) ease-mystic in-data-bar:end-3 motion-reduce:transition-none"
    />
  )
}

/** How far down in the list it is, also when it lies in a group that has a place of its own. */
function topOf(target: HTMLElement, list: Element | null) {
  let top = 0
  let at: Element | null = target
  while (at instanceof HTMLElement && at !== list) {
    top += at.offsetTop
    at = at.offsetParent
  }
  return top
}

/**
 * How high the content is once everything has arrived. While the patch or a row is still sliding to its
 * place it can reach below the last row, and scrollHeight would take that for more rows.
 */
function heightOf(list: HTMLElement) {
  let end = 0
  for (const child of list.children) {
    if (!(child instanceof HTMLElement)) continue
    const top =
      child.offsetParent === list
        ? child.offsetTop
        : child.offsetTop - list.offsetTop - list.clientTop
    end = Math.max(end, top + child.offsetHeight)
  }
  if (!end) return list.scrollHeight
  end += parseFloat(getComputedStyle(list).paddingBottom)
  return Math.min(end, list.scrollHeight)
}

/** Rows fade where the list goes on. Goes with a ScrollBar right after the list. */
function fadeEdges(list: HTMLElement) {
  const below = heightOf(list) - list.clientHeight - list.scrollTop
  list.style.setProperty("--above", `${Math.min(list.scrollTop, 32)}px`)
  list.style.setProperty("--below", `${Math.min(Math.max(below, 0), 32)}px`)
}

/** The same for a row that goes on sideways. Its own surface has to lie around it, or that fades too. */
function fadeSides(row: HTMLElement) {
  const hidden = row.scrollWidth - row.clientWidth
  // From right to left a row starts at zero too, and counts down from there
  const rtl = getComputedStyle(row).direction === "rtl"
  const left = row.scrollLeft + (rtl ? hidden : 0)
  const right = hidden - left
  // A row with nothing hidden wears no mask at all: one at rest makes Chrome drop frames
  row.toggleAttribute("data-fading", hidden > 1)
  // The end can be a fraction of a pixel short of the rounded widths
  row.style.setProperty("--left", `${left > 1 ? Math.min(left, 56) : 0}px`)
  row.style.setProperty("--right", `${right > 1 ? Math.min(right, 56) : 0}px`)
}

/**
 * A thin bar for what scrolls up and down, or with `sideways` for a row that goes on at its end. Put it right after
 * the part that scrolls, in the same positioned box, and hide the bar of the browser with [scrollbar-width:none]. It
 * lies over the padding, and it is only there when there is something to scroll. The keyboard and screen readers
 * scroll the part itself. It also keeps the soft edges of that part right, whatever comes and goes in it.
 */
function ScrollBar({
  quiet = false,
  sideways = false,
  className,
}: {
  /** Only seen while the pointer is over the part or it is moving. For what stays on the page, such as a menu. */
  quiet?: boolean
  /** Along the bottom, for what scrolls from side to side. */
  sideways?: boolean
  className?: string
}) {
  const bar = React.useRef<HTMLDivElement>(null)
  const thumb = React.useRef<HTMLDivElement>(null)

  React.useLayoutEffect(() => {
    const track = bar.current
    const grip = thumb.current
    const list = track?.previousElementSibling
    if (!track || !grip || !(list instanceof HTMLElement)) return
    let calm: number

    const place = () => {
      measure()
      if (sideways) fadeSides(list)
      else fadeEdges(list)
    }
    const measure = () => {
      const view = sideways ? list.clientWidth : list.clientHeight
      const all = sideways ? list.scrollWidth : heightOf(list)
      const hidden = all - view
      const scrolls = hidden > 1 && view > 0
      track.toggleAttribute("data-scrolls", scrolls)
      // Rows end before the bar, and so does the patch
      list.toggleAttribute("data-bar", scrolls)
      if (hidden <= 1) return
      const edge = edgeOf(list)
      if (sideways) {
        track.style.left = `${list.offsetLeft}px`
        track.style.width = `${view}px`
        const room = track.clientWidth - 2 * edge
        const size = Math.max(28, (room * view) / all)
        // From right to left it counts down from zero
        const start =
          getComputedStyle(list).direction === "rtl" ? room - size : 0
        const at = Math.min(Math.max(list.scrollLeft / hidden, -1), 1)
        grip.style.width = `${size}px`
        grip.style.translate = `${edge + start + at * (room - size)}px 0`
        return
      }
      track.style.top = `${list.offsetTop}px`
      track.style.height = `${view}px`
      // The part can reach into the padding around it, and the bar lies at its edge
      const beside = track.offsetParent
      if (beside) {
        const rtl = getComputedStyle(list).direction === "rtl"
        track.style.insetInlineEnd = `${rtl ? list.offsetLeft : beside.clientWidth - list.offsetLeft - list.offsetWidth}px`
      }
      const room = track.clientHeight - 2 * edge
      const size = Math.max(28, (room * view) / all)
      const at = Math.min(Math.max(list.scrollTop / hidden, 0), 1)
      grip.style.height = `${size}px`
      grip.style.translate = `0 ${edge + at * (room - size)}px`
    }
    const move = () => {
      place()
      track.setAttribute("data-moving", "")
      clearTimeout(calm)
      calm = window.setTimeout(() => track.removeAttribute("data-moving"), 700)
    }

    const sizes = new ResizeObserver(place)
    const watch = () => {
      sizes.disconnect()
      sizes.observe(list)
      for (const child of list.children)
        if (!child.matches("[data-slot=list-highlight]")) sizes.observe(child)
    }
    // Rows come and go while someone types
    const rows = new MutationObserver(() => {
      watch()
      place()
    })
    watch()
    place()
    rows.observe(list, { childList: true })
    list.addEventListener("scroll", move, { passive: true })
    return () => {
      clearTimeout(calm)
      sizes.disconnect()
      rows.disconnect()
      list.removeEventListener("scroll", move)
    }
  }, [sideways])

  return (
    <div
      ref={bar}
      data-slot="scroll-bar"
      aria-hidden="true"
      data-sideways={sideways ? "" : undefined}
      // The focus stays where it is, and the list does not take it for a click beside a row
      onMouseDown={(event) => event.preventDefault()}
      onClick={(event) => event.stopPropagation()}
      onPointerDown={(event) => {
        const track = bar.current
        const grip = thumb.current
        const list = track?.previousElementSibling
        if (event.button || !track || !grip || !list) return
        event.preventDefault()
        event.stopPropagation()
        pullAlong(track, grip, list, event.nativeEvent)
      }}
      className={cn(
        "group/bar invisible absolute z-1 touch-none opacity-0 transition-opacity duration-200 select-none in-data-closed:opacity-0! in-data-ending-style:opacity-0! data-scrolls:visible pointer-coarse:pointer-events-none",
        sideways ? "bottom-0 h-3" : "end-0 w-3",
        quiet
          ? "hover:opacity-100 data-held:opacity-100 data-moving:opacity-100 [:hover+&]:opacity-100"
          : "data-scrolls:opacity-100",
        className
      )}
    >
      <div
        ref={thumb}
        className={cn(
          "absolute rounded-full bg-(--mystic-bar) duration-200 group-hover/bar:bg-(--mystic-bar-held) group-data-held/bar:bg-(--mystic-bar-held)",
          sideways
            ? "bottom-1 left-0 h-1 transition-[height,background-color] group-hover/bar:h-1.5 group-data-held/bar:h-1.5"
            : "end-1 w-1 transition-[width,background-color] group-hover/bar:w-1.5 group-data-held/bar:w-1.5"
        )}
      />
    </div>
  )
}

/** The list follows the grip for as long as it is held. A press beside the grip brings it there first. */
function pullAlong(
  track: HTMLElement,
  grip: HTMLElement,
  list: Element,
  event: PointerEvent
) {
  const sideways = track.hasAttribute("data-sideways")
  const along = (element: Element) => {
    const box = element.getBoundingClientRect()
    return sideways
      ? { start: box.left, size: box.width }
      : { start: box.top, size: box.height }
  }
  const spot = (event: PointerEvent) =>
    sideways ? event.clientX : event.clientY
  const box = along(track)
  const held = along(grip)
  const from = spot(event) - held.start
  const inside = from >= 0 && from <= held.size
  const grab = inside ? from : held.size / 2
  const rtl = getComputedStyle(list).direction === "rtl"
  const edge = edgeOf(list)
  const pull = (event: PointerEvent) => {
    const room = box.size - 2 * edge - held.size
    const at = (spot(event) - grab - box.start - edge) / room
    // At once, also on a page that glides to its links
    list.scrollTo(
      sideways
        ? {
            left: (rtl ? at - 1 : at) * (list.scrollWidth - list.clientWidth),
            behavior: "instant",
          }
        : {
            top: at * (list.scrollHeight - list.clientHeight),
            behavior: "instant",
          }
    )
  }
  if (!inside) pull(event)
  const stop = new AbortController()
  const { signal } = stop
  track.setPointerCapture(event.pointerId)
  track.setAttribute("data-held", "")
  track.addEventListener("pointermove", pull, { signal })
  track.addEventListener(
    "lostpointercapture",
    () => {
      stop.abort()
      track.removeAttribute("data-held")
    },
    { signal }
  )
}

/** Between the ends of the bar and those of the list. In a round corner it begins where the curve has left it room. */
function edgeOf(list: Element) {
  return Math.max(6, parseFloat(getComputedStyle(list).borderEndEndRadius) / 2)
}

/** The check of the chosen row. It is drawn, and needs group/item on the row. */
function Tick({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={cn(
        "size-4.5 shrink-0 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round]",
        className
      )}
    >
      <path
        d="m5.5 12.5 4.2 4.2L18.5 8"
        pathLength={1}
        className="opacity-0 [stroke-dasharray:1] [stroke-dashoffset:1] [transition:stroke-dashoffset_calc(.2s*var(--mystic-icons,1))_ease-out,opacity_.05s_calc(.15s*var(--mystic-icons,1))] group-data-checked/item:[transition:stroke-dashoffset_calc(.3s*var(--mystic-icons,1))_ease-out,opacity_.05s] group-data-selected/item:[transition:stroke-dashoffset_calc(.3s*var(--mystic-icons,1))_ease-out,opacity_.05s] group-data-checked/item:opacity-100 group-data-checked/item:[stroke-dashoffset:0] group-data-selected/item:opacity-100 group-data-selected/item:[stroke-dashoffset:0] motion-reduce:transition-none!"
      />
    </svg>
  )
}

export { fadeEdges, fadeSides, Highlight, pullAlong, ScrollBar, Tick }
