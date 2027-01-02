"use client"

import * as React from "react"
import { flushSync } from "react-dom"

import { cn } from "@/lib/utils"
import {
  handSpeed,
  keepSpeed,
  prefersReducedMotion,
  speedOf,
  springOn,
  springTo,
  thrown,
} from "@/lib/mystic-motion"
import { GripIcon } from "@/components/mystic/icons"

type SortableListProps<Item extends { id: string }> = Omit<
  React.ComponentProps<"ul">,
  "children" | "aria-label"
> & {
  /** Names the list for screen readers. */
  label: string
  /** In the order they are shown. The `id` stays with its item. */
  items: readonly Item[]
  /** Called once, when a row has been let go somewhere else. */
  onItemsChange: (items: Item[]) => void
  /** What stands in a row, after its handle. */
  children: (item: Item, index: number) => React.ReactNode
  /** The name of one item in plain text, for its handle and for screen readers. */
  nameOf: (item: Item) => string
  /** What screen readers hear, for another language. */
  texts?: Partial<typeof english>
  disabled?: boolean
}

const english = {
  handle: (name: string) => `Move ${name}`,
  lifted: (name: string, place: number, count: number) =>
    `${name} lifted, ${place} of ${count}. Arrow keys move it, Enter puts it down, Escape takes it back. Or press the row whose place it takes.`,
  moved: (place: number, count: number) => `${place} of ${count}`,
  dropped: (name: string, place: number, count: number) =>
    `${name} put down, ${place} of ${count}`,
  cancelled: (name: string) => `${name} is back in its place`,
}

/** A row on its way. All numbers are pixels from the top of the list. */
type Lift = {
  id: string
  row: HTMLElement
  /** The rows as they stand, and their places before anything moved. */
  rows: HTMLElement[]
  tops: number[]
  heights: number[]
  from: number
  to: number
  /** Between the top of the row and the pointer. Without one, the keyboard moves it. */
  grab: number | null
  /** Lifted with one press. The next press, on another row, says where it goes. */
  pressed?: boolean
}

/** Rows that people put in order. One is lifted, and the others make room while it is on its way. */
function SortableList<Item extends { id: string }>({
  label,
  items,
  onItemsChange,
  children,
  nameOf,
  texts,
  disabled,
  className,
  ref,
  ...props
}: SortableListProps<Item>) {
  React.useEffect(keepSpeed, [])
  const list = React.useRef<HTMLUListElement>(null)
  const slot = React.useRef<HTMLLIElement>(null)
  React.useImperativeHandle(ref, () => list.current!)
  const lift = React.useRef<Lift>(null)
  const pointer = React.useRef(0)
  const hand = React.useRef<ReturnType<typeof handSpeed>>(null)
  /** How fast each row still moved when one was let go, in pixels per millisecond. */
  const flung = React.useRef(new Map<string, number>())
  /** The press at the end of a drag is not one of its own. */
  const dragged = React.useRef(false)
  const frame = React.useRef(0)
  const tops = React.useRef(new Map<string, number>())
  /** The handle that has the keyboard. It loses it where the browser puts its row somewhere else. */
  const focused = React.useRef<string>(null)
  const [held, setHeld] = React.useState<{
    id: string
    byKeys: boolean
  } | null>(null)
  const [said, setSaid] = React.useState("")
  const words = { ...english, ...texts }
  const order = items.map(({ id }) => id).join("\n")

  const rowsOf = () => [
    ...(list.current?.querySelectorAll<HTMLElement>(
      ":scope > [data-slot=sortable-row]"
    ) ?? []),
  ]

  // After every new order, and after a row has been let go, each row glides from where it was seen
  React.useLayoutEffect(() => {
    if (lift.current) return
    const rows = rowsOf()
    const still = prefersReducedMotion()
    const moves = rows.map((row) => {
      const id = row.dataset.id!
      const before = tops.current.get(id)
      const seen = before === undefined ? null : before + shiftOf(row)
      return { row, seen, top: row.offsetTop }
    })
    // The first time everything is simply there
    const fresh = tops.current.size === 0
    tops.current = new Map(moves.map(({ row, top }) => [row.dataset.id!, top]))
    for (const { row, seen, top } of moves) {
      const sorting = row
        .getAnimations()
        .filter((animation) => animation.id === "sort")
      const speed = speedOf(...sorting)
      sorting.forEach((animation) => animation.cancel())
      row.style.translate = row.style.transition = ""
      const rest = () => {
        row.style.zIndex = ""
      }
      if (still || fresh) rest()
      else if (seen === null) {
        rest()
        row.animate(
          { opacity: [0, 1] },
          { id: "sort", duration: 220, easing: "ease-out" }
        )
      } else if (Math.abs(seen - top) < 0.5) rest()
      else {
        const home = springTo(
          row,
          { translate: [`0 ${seen - top}px`, "0 0"] },
          { id: "sort" }
        )
        const own = flung.current.get(row.dataset.id!)
        if (own) thrown(home, own, top - seen)
        else springOn(home, speed)
        home.onfinish = rest
      }
    }
    flung.current.clear()
    const back = rows.find((row) => row.dataset.id === focused.current)
    focused.current = null
    back
      ?.querySelector<HTMLElement>("[data-slot=sortable-handle]")
      ?.focus({ preventScroll: true })
  }, [order, held])

  // The places change with the width and the density as well
  React.useEffect(() => {
    const element = list.current
    if (!element) return
    const observer = new ResizeObserver(() => {
      if (lift.current) return
      for (const row of rowsOf())
        tops.current.set(row.dataset.id!, row.offsetTop)
    })
    observer.observe(element)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame.current)
    }
  }, [])

  /** Takes a row out of its place. What it leaves is a hollow that goes along to where it will fall. */
  function pick(id: string, y: number | null) {
    const rows = rowsOf()
    const from = rows.findIndex((row) => row.dataset.id === id)
    const element = list.current
    if (from < 0 || !element || disabled) return
    const row = rows[from]
    const shift = shiftOf(row)
    const places = rows.map((other) => other.offsetTop)
    const now = y === null ? null : y - element.getBoundingClientRect().top
    lift.current = {
      id,
      row,
      rows,
      tops: places,
      heights: rows.map((other) => other.offsetHeight),
      from,
      to: from,
      // Wherever it is on its way, it is taken there
      grab: now === null ? null : now - places[from] - shift,
    }
    row.getAnimations().forEach((animation) => {
      if (animation.id === "sort") animation.cancel()
    })
    row.style.translate = `0 ${shift}px`
    row.style.zIndex = "2"
    const hollow = slot.current
    if (hollow) {
      hollow.style.transition = "none"
      hollow.style.height = `${row.offsetHeight}px`
      hollow.style.translate = `0 ${places[from]}px`
      void hollow.offsetWidth
      hollow.style.transition = ""
    }
    // The others have to be ready to glide before the first of them moves
    flushSync(() => {
      setHeld({ id, byKeys: y === null })
      setSaid(words.lifted(nameOf(items[from]), from + 1, items.length))
    })
  }

  /** Where the row would fall now. The others make room, and the hollow goes there. */
  function aim(to: number) {
    const hold = lift.current
    if (!hold || hold.to === to) return
    hold.to = to
    const { rows, tops, heights, from } = hold
    const space = rows.length > 1 ? tops[1] - tops[0] - heights[0] : 0
    const room = heights[from] + space
    rows.forEach((row, index) => {
      if (index === from) return
      const down = index < from && index >= to
      const up = index > from && index <= to
      row.style.translate = down ? `0 ${room}px` : up ? `0 ${-room}px` : ""
    })
    if (slot.current) slot.current.style.translate = `0 ${placeOf(hold)}px`
    setSaid(words.moved(to + 1, rows.length))
  }

  /** The row is where the pointer is. At the edge of what scrolls, the list goes on by itself. */
  function follow() {
    const hold = lift.current
    const element = list.current
    if (!hold || hold.grab === null || !element) return
    const { tops, heights, from, rows, row } = hold
    const y = pointer.current - element.getBoundingClientRect().top - hold.grab
    const end = tops[rows.length - 1] + heights[rows.length - 1] - heights[from]
    // Out of the list it only comes along a little
    const top =
      y < tops[0]
        ? tops[0] - give(tops[0] - y)
        : y > end
          ? end + give(y - end)
          : y
    row.style.translate = `0 ${top - tops[from]}px`
    hand.current?.at(top + element.getBoundingClientRect().top)
    let to = from
    // A neighbour makes room as soon as the row covers half of it
    while (to > 0 && top < tops[to - 1] + heights[to - 1] / 2) to--
    while (
      to < rows.length - 1 &&
      top + heights[from] > tops[to + 1] + heights[to + 1] / 2
    )
      to++
    aim(to)
  }

  function put(keep: boolean) {
    const hold = lift.current
    if (!hold) return
    cancelAnimationFrame(frame.current)
    lift.current = null
    const { from, to, rows } = hold
    // They stop where they are seen, and go on from there in the new order
    const shifts = rows.map(shiftOf)
    rows.forEach((row) => {
      const speed = speedOf(...row.getAnimations())?.translate?.speed[1]
      if (speed) flung.current.set(row.dataset.id!, speed)
    })
    const own = hold.grab === null ? 0 : hand.current?.end()
    if (own) flung.current.set(hold.id, own)
    rows.forEach((row, index) => {
      row.style.transition = "none"
      row.style.translate = `0 ${shifts[index]}px`
    })
    if (hold.grab === null) focused.current = hold.id
    const name = nameOf(items[from])
    setHeld(null)
    if (!keep) return setSaid(words.cancelled(name))
    setSaid(words.dropped(name, to + 1, items.length))
    if (from !== to) onItemsChange(moveItem(items, from, to))
  }

  // A press beside the list leaves everything as it was
  React.useEffect(() => {
    if (!held) return
    const press = (event: PointerEvent) => {
      if (lift.current?.pressed && !list.current?.contains(event.target as Node))
        put(false)
    }
    document.addEventListener("pointerdown", press)
    return () => document.removeEventListener("pointerdown", press)
  })

  /** Not everybody can drag. One press on the handle lifts the row, a press on another row puts it there. */
  function onPress(event: React.MouseEvent<HTMLElement>, id: string) {
    // The keyboard and screen readers press without a pointer
    if (!event.detail || disabled) return
    const hold = lift.current
    if (hold?.pressed) {
      // What lies in the row is not meant now
      event.preventDefault()
      event.stopPropagation()
      const to = hold.rows.findIndex((row) => row.dataset.id === id)
      if (to >= 0) aim(to)
      return put(to !== hold.from)
    }
    const handle = (event.target as Element).closest(
      "[data-slot=sortable-handle]"
    )
    if (!handle || hold || dragged.current) return
    pick(id, null)
    if (lift.current) (lift.current as NonNullable<Lift>).pressed = true
  }

  function onPointerDown(event: React.PointerEvent<HTMLElement>, id: string) {
    dragged.current = false
    if (event.button || disabled || (lift.current && !lift.current.pressed))
      return
    const target = event.target as Element
    const byHandle = target.closest("[data-slot=sortable-handle]")
    // On touch the row itself scrolls the page
    const row = event.currentTarget
    // Only what is pressed in the row counts, not what the list stands in
    const pressed = target.closest(own)
    const busy = pressed !== null && pressed !== row && row.contains(pressed)
    if (!byHandle && (event.pointerType !== "mouse" || busy)) return
    const start = event.clientY
    const { pointerId } = event
    const stop = new AbortController()
    const { signal } = stop
    let lifted = false

    const move = (event: PointerEvent) => {
      if (event.pointerId !== pointerId) return
      pointer.current = event.clientY
      if (!lifted) {
        if (Math.abs(event.clientY - start) < 4) return
        lifted = dragged.current = true
        row.setPointerCapture(pointerId)
        // Lifted with a press and then dragged after all
        if (lift.current) put(false)
        pick(id, start)
        hand.current = handSpeed()
        const scroller = scrollerOf(row)
        const tick = () => {
          if (!lift.current) return
          const speed = pullOf(scroller, pointer.current)
          if (speed) {
            scroller.scrollTop += speed
            follow()
          }
          frame.current = requestAnimationFrame(tick)
        }
        frame.current = requestAnimationFrame(tick)
      }
      follow()
    }
    const end = (event: PointerEvent) => {
      if (event.pointerId !== pointerId) return
      stop.abort()
      if (lifted) put(event.type === "pointerup")
    }
    const key = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !lifted) return
      event.preventDefault()
      event.stopPropagation()
      stop.abort()
      put(false)
    }
    window.addEventListener("pointermove", move, { signal })
    window.addEventListener("pointerup", end, { signal })
    window.addEventListener("pointercancel", end, { signal })
    window.addEventListener("keydown", key, { signal, capture: true })
  }

  function onKeyDown(event: React.KeyboardEvent, id: string) {
    const hold = lift.current
    const { key } = event
    if (!hold) {
      if (key !== " " && key !== "Enter") return
      event.preventDefault()
      return pick(id, null)
    }
    if (hold.grab !== null) return
    const last = hold.rows.length - 1
    const to = {
      ArrowUp: Math.max(hold.to - 1, 0),
      ArrowDown: Math.min(hold.to + 1, last),
      Home: 0,
      End: last,
    }[key]
    if (to !== undefined) {
      event.preventDefault()
      aim(to)
      hold.row.style.translate = `0 ${placeOf(hold) - hold.tops[hold.from]}px`
      hold.row.scrollIntoView({ block: "nearest" })
    } else if (key === " " || key === "Enter" || key === "Escape") {
      event.preventDefault()
      event.stopPropagation()
      put(key !== "Escape")
    }
  }

  return (
    <>
      <ul
        ref={list}
        data-slot="sortable-list"
        aria-label={label}
        data-held={held === null ? undefined : ""}
        className={cn(
          "relative isolate grid grid-cols-[minmax(0,1fr)] gap-[calc(var(--mystic-gap)-0.25rem)] text-start text-sm/5",
          className
        )}
        {...props}
      >
        {items.map((item, index) => (
          <li
            key={item.id}
            data-slot="sortable-row"
            data-id={item.id}
            data-held={held?.id === item.id ? "" : undefined}
            onPointerDown={(event) => onPointerDown(event, item.id)}
            onClickCapture={(event) => onPress(event, item.id)}
            className={cn(
              "group/row relative",
              // While one is held, the others are moved by hand and arrive on the spring
              held &&
                (held.id !== item.id || held.byKeys) &&
                "transition-[translate] duration-(--mystic-duration) ease-mystic motion-reduce:transition-none"
            )}
          >
            <div
              className={cn(
                "mystic-plate flex min-h-(--mystic-height-control) items-center rounded-(--mystic-radius-control) select-none",
                !disabled && "pointer-fine:cursor-grab",
                held && "pointer-fine:cursor-grabbing",
                held?.id === item.id &&
                  "scale-[1.015] [--plate-edge:var(--mystic-sheet-edge)] [--plate:var(--mystic-sheet)]"
              )}
            >
              <button
                type="button"
                data-slot="sortable-handle"
                aria-label={words.handle(nameOf(item))}
                aria-pressed={held?.id === item.id}
                disabled={disabled}
                onKeyDown={(event) => onKeyDown(event, item.id)}
                onKeyUp={(event) => {
                  if (event.key === " ") event.preventDefault()
                }}
                // A screen reader presses without a key
                onClick={(event) => {
                  if (event.detail) return
                  const hold = lift.current
                  if (!hold) {
                    pick(item.id, null)
                    if (lift.current)
                      (lift.current as NonNullable<Lift>).pressed = true
                    return
                  }
                  if (hold.id !== item.id) aim(index)
                  put(true)
                }}
                onBlur={() => {
                  if (lift.current?.grab === null && !lift.current.pressed)
                    put(false)
                }}
                className="relative ms-1 grid h-(--mystic-height-button) w-(--mystic-height-small) shrink-0 cursor-[inherit] touch-none place-items-center rounded-(--mystic-radius-small) text-mystic-mute outline-0 outline-offset-[-2px] outline-(--mystic-ring) transition-colors duration-200 [-webkit-tap-highlight-color:transparent] group-hover/row:text-mystic-ink group-data-held/row:text-mystic-ink focus-visible:outline-2 disabled:opacity-38 disabled:group-hover/row:text-mystic-mute pointer-coarse:after:absolute pointer-coarse:after:-inset-x-1.5 pointer-coarse:after:-inset-y-1"
              >
                <GripIcon />
              </button>
              {/* A Button at the end is as far from the side as from above and below */}
              <div className="min-w-0 flex-1 py-2 ps-1 pe-(--mystic-pad) has-[>*>button]:pe-2">
                {children(item, index)}
              </div>
            </div>
          </li>
        ))}
        {/* The hollow that waits for the row */}
        <li
          ref={slot}
          aria-hidden="true"
          role="presentation"
          className={cn(
            "mystic-well pointer-events-none absolute inset-x-0 top-0 -z-1 rounded-(--mystic-radius-control) transition-[translate,opacity] duration-[var(--mystic-duration),.18s] ease-mystic motion-reduce:transition-none",
            !held && "opacity-0"
          )}
        />
      </ul>
      <span role="status" aria-live="assertive" className="sr-only">
        {said}
      </span>
    </>
  )
}

/** What has its own use for a press. The rest of the row can be dragged with a mouse. */
const own =
  "a, button, input, select, textarea, label, [role], [contenteditable=true]"

/** The top of the place that waits for the row. */
function placeOf({ tops, heights, from, to }: Lift) {
  return to > from ? tops[to] + heights[to] - heights[from] : tops[to]
}

/** Pulled out of the list, it gives way less and less. */
const give = (away: number) => 20 * (1 - Math.exp(-away / 60))

/** How far a row is from its place at this moment. */
function shiftOf(row: HTMLElement) {
  const [, y] = getComputedStyle(row).translate.split(" ")
  return parseFloat(y) || 0
}

function scrollerOf(element: Element): Element {
  for (let box = element.parentElement; box; box = box.parentElement) {
    const { overflowY } = getComputedStyle(box)
    if (/auto|scroll/.test(overflowY) && box.scrollHeight > box.clientHeight)
      return box
  }
  return document.scrollingElement ?? document.documentElement
}

/** Pixels per frame, more the closer the pointer is to the edge. */
function pullOf(scroller: Element, y: number) {
  const whole = scroller === document.scrollingElement
  const box = scroller.getBoundingClientRect()
  const top = whole ? 0 : Math.max(box.top, 0)
  const bottom = whole ? innerHeight : Math.min(box.bottom, innerHeight)
  const near = 56
  if (y < top + near) return -Math.min((top + near - y) / near, 1) * 14
  if (y > bottom - near) return Math.min((y - bottom + near) / near, 1) * 14
  return 0
}

/** The same items, with one of them somewhere else. For a menu with "Move up" as well. */
function moveItem<Item>(items: readonly Item[], from: number, to: number) {
  const next = [...items]
  next.splice(to, 0, ...next.splice(from, 1))
  return next
}

export { moveItem, SortableList, type SortableListProps }
