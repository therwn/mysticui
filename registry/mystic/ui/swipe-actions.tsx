"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { springAlong } from "@/lib/mystic-motion"

type SwipeAction = {
  /** One word. */
  label: string
  /** From `@/components/mystic/icons`. */
  icon: React.ReactNode
  onSelect: () => void
  /** `danger` for what deletes. */
  tone?: "neutral" | "danger"
}

type SwipeActionsProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** Seen when the row is pulled away from its end. The one that is used most stands last, at the edge. */
  end?: readonly SwipeAction[]
  /** Seen when it is pulled the other way. */
  start?: readonly SwipeAction[]
  /** Pulled all the way, the row does what stands at the edge without another press. */
  full?: boolean
  disabled?: boolean
  /** The row itself. */
  children: React.ReactNode
}

type Side = "start" | "end"

/** How wide one action is, and how far a row has to be pulled to stay open. */
const WIDE = 72
const OPENS = 0.4

/** Only one row of the page is open. */
let openRow: (() => void) | null = null

/** A row that is pulled aside for what can be done with it. The actions grow out of the edge, as far as it is pulled. */
function SwipeActions({
  end = none,
  start = none,
  full = false,
  disabled = false,
  className,
  children,
  ref,
  ...props
}: SwipeActionsProps) {
  const root = React.useRef<HTMLDivElement>(null)
  React.useImperativeHandle(ref, () => root.current!)
  /** Pixels the row is pulled. Above zero the actions at its end are seen, below those at its start. */
  const pull = React.useRef(0)
  const stop = React.useRef<() => void>(null)
  /** A press that ends a pull is not meant for what lies in the row. */
  const swallow = React.useRef(false)
  const [open, setOpen] = React.useState<Side | null>(null)

  const widthOf = (side: Side) => (side === "end" ? end : start).length * WIDE

  function paint(next: number) {
    const element = root.current
    if (!element) return
    pull.current = next
    const side = next < 0 ? "start" : "end"
    const wide = widthOf(side)
    const all = element.offsetWidth
    element.style.setProperty("--pull", `${next}px`)
    element.style.setProperty(
      "--shown",
      `${wide ? Math.min(Math.abs(next) / wide, 1) : 0}`
    )
    element.toggleAttribute("data-start", next < 0)
    element.toggleAttribute("data-end", next > 0)
    // From here on, letting go does it
    element.toggleAttribute(
      "data-full",
      full && Math.abs(next) > Math.max(all * 0.55, wide + 24)
    )
  }

  function glide(to: number, done?: () => void) {
    const element = root.current
    if (!element) return
    stop.current?.()
    const from = pull.current
    if (from === to) return done?.()
    stop.current = springAlong(
      element,
      (at) => {
        const next = from + (to - from) * at
        // Swinging over at rest would show the other side for a moment
        paint(to === 0 && Math.sign(next) !== Math.sign(from) ? 0 : next)
      },
      done
    )
  }

  const close = React.useEffectEvent(() => {
    setOpen(null)
    glide(0)
  })

  function settle(side: Side | null) {
    setOpen(side)
    glide(side ? widthOf(side) * (side === "end" ? 1 : -1) : 0)
  }

  // Another row that opens closes this one, and so does a press anywhere else
  React.useEffect(() => {
    if (!open) return
    const shut = () => close()
    openRow?.()
    openRow = shut
    const press = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) shut()
    }
    document.addEventListener("pointerdown", press)
    return () => {
      document.removeEventListener("pointerdown", press)
      if (openRow === shut) openRow = null
    }
  }, [open])
  React.useEffect(() => () => stop.current?.(), [])

  function run(action: SwipeAction) {
    settle(null)
    action.onSelect()
  }

  function onPointerDown(event: React.PointerEvent<HTMLElement>) {
    const element = root.current
    if (!element || event.button || disabled) return
    if ((event.target as Element).closest(own)) return
    swallow.current = false
    const { pointerId, clientX, clientY } = event
    const rtl = getComputedStyle(element).direction === "rtl"
    const from = pull.current
    const listen = new AbortController()
    const { signal } = listen
    let held = false
    let last = { x: clientX, time: event.timeStamp, speed: 0 }

    const move = (event: PointerEvent) => {
      if (event.pointerId !== pointerId) return
      const x = event.clientX - clientX
      if (!held) {
        // Up and down belongs to the page
        if (Math.abs(event.clientY - clientY) > 10 && Math.abs(x) < 10)
          return listen.abort()
        if (Math.abs(x) < 8) return
        held = true
        swallow.current = true
        stop.current?.()
        element.setPointerCapture(pointerId)
        element.dataset.held = ""
        getSelection()?.removeAllRanges()
      }
      const time = event.timeStamp - last.time
      if (time > 0) {
        const speed = (event.clientX - last.x) / time
        last = {
          x: event.clientX,
          time: event.timeStamp,
          speed: last.speed * 0.4 + speed * 0.6,
        }
      }
      const wanted = from + (rtl ? x : -x)
      const wide = widthOf(wanted < 0 ? "start" : "end")
      const far = Math.abs(wanted)
      const most = full && wide ? element.offsetWidth : wide
      // Past its end it gives way less and less
      const soft =
        far <= most ? far : most + 48 * (1 - Math.exp((most - far) / 90))
      paint(Math.sign(wanted) * soft)
    }
    const release = (event: PointerEvent) => {
      if (event.pointerId !== pointerId) return
      listen.abort()
      delete element.dataset.held
      if (!held) return
      const now = pull.current
      const side: Side = now < 0 ? "start" : "end"
      const list = side === "end" ? end : start
      if (event.type === "pointercancel" || !list.length) return settle(open)
      // A flick decides by itself, whatever way has been made
      const idle = event.timeStamp - last.time > 80
      const speed = (idle ? 0 : last.speed) * (rtl ? 1 : -1) * Math.sign(now)
      if (element.hasAttribute("data-full") && speed > -0.35) {
        const edge = side === "end" ? list[list.length - 1] : list[0]
        return run(edge)
      }
      const opens =
        speed > 0.35 || (speed > -0.35 && Math.abs(now) > widthOf(side) * OPENS)
      settle(opens ? side : null)
    }
    window.addEventListener("pointermove", move, { signal })
    window.addEventListener("pointerup", release, { signal })
    window.addEventListener("pointercancel", release, { signal })
  }

  const actions = (side: Side, list: readonly SwipeAction[]) =>
    list.length ? (
      <div
        data-slot={`swipe-actions-${side}`}
        data-open={open === side ? "" : undefined}
        // Reached with the keyboard, they show themselves
        onFocus={(event) => {
          if (event.target.matches(":focus-visible") && open !== side)
            settle(side)
        }}
        onBlur={(event) => {
          if (open && !event.currentTarget.contains(event.relatedTarget))
            settle(null)
        }}
        className={cn(
          "absolute inset-y-0 flex overflow-clip",
          side === "end"
            ? "end-0 w-[max(0px,var(--pull))]"
            : "start-0 w-[max(0px,calc(var(--pull)*-1))]"
        )}
      >
        {list.map((action, index) => {
          const edge = index === (side === "end" ? list.length - 1 : 0)
          return (
            <button
              key={action.label}
              type="button"
              data-slot="swipe-action"
              data-tone={action.tone}
              disabled={disabled}
              onClick={() => run(action)}
              className={cn(
                "group/action min-w-0 flex-1 cursor-pointer p-1 text-mystic-ink outline-none select-none [-webkit-tap-highlight-color:transparent] data-[tone=danger]:text-(--mystic-danger-ink)",
                "[transition:flex-grow_var(--mystic-duration)_var(--mystic-ease),padding_.2s_ease,opacity_.15s_ease] motion-reduce:transition-none",
                !edge &&
                  "group-data-full/swipe:grow-0 group-data-full/swipe:basis-0 group-data-full/swipe:px-0 group-data-full/swipe:opacity-0"
              )}
            >
              <span className="mystic-inlay flex size-full">
                <span
                  data-tone={action.tone ?? "secondary"}
                  className="mystic-plate flex size-full flex-col items-center justify-center gap-0.5 overflow-clip rounded-(--mystic-radius-small) -outline-offset-2 outline-(--mystic-ring) group-focus-visible/action:outline-2"
                >
                  <span className="flex scale-[calc(.5+.5*var(--shown))] flex-col items-center gap-0.5 opacity-(--shown)">
                    {action.icon}
                    <span className="text-[0.6875rem]/4 font-medium whitespace-nowrap">
                      {action.label}
                    </span>
                  </span>
                </span>
              </span>
            </button>
          )
        })}
      </div>
    ) : null

  return (
    <div
      ref={root}
      data-slot="swipe-actions"
      onPointerDown={onPointerDown}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !open) return
        event.stopPropagation()
        settle(null)
      }}
      onDragStart={(event) => event.preventDefault()}
      className={cn(
        "group/swipe relative touch-pan-y overflow-clip rounded-(--mystic-radius-button) text-start [--pull:0px] [--shown:0] data-held:select-none",
        className
      )}
      {...props}
    >
      <div
        onClickCapture={(event) => {
          if (!swallow.current && !open) return
          // Open, the row only closes again
          event.preventDefault()
          event.stopPropagation()
          if (!swallow.current) settle(null)
          swallow.current = false
        }}
        // What goes out of sight dissolves at the edge
        className="group-data-end/swipe:[mask-image:linear-gradient(to_right,transparent,#000_min(1.5rem,var(--pull)))] group-data-start/swipe:[mask-image:linear-gradient(to_left,transparent,#000_min(1.5rem,calc(var(--pull)*-1)))] rtl:group-data-end/swipe:[mask-image:linear-gradient(to_left,transparent,#000_min(1.5rem,var(--pull)))] rtl:group-data-start/swipe:[mask-image:linear-gradient(to_right,transparent,#000_min(1.5rem,calc(var(--pull)*-1)))]"
      >
        <div className="translate-x-[calc(var(--pull)*-1)] rtl:translate-x-(--pull)">
          {children}
        </div>
      </div>
      {actions("start", start)}
      {actions("end", end)}
    </div>
  )
}

const none: readonly SwipeAction[] = []

/** What moves sideways itself, or is typed into. */
const own =
  "input, textarea, select, [contenteditable=true], [role=slider], [data-slot=swipe-action]"

export { SwipeActions, type SwipeAction, type SwipeActionsProps }
