"use client"

import * as React from "react"
import { Field } from "@base-ui/react/field"

import { cn } from "@/lib/utils"
import { prefersReducedMotion } from "@/lib/mystic-motion"
import {
  FieldControl,
  fieldLabel,
  FieldMessage,
  useFieldState,
  useFormReset,
  type FieldStatus,
} from "@/components/mystic/field"
import { CloseIcon, UndoIcon } from "@/components/mystic/icons"
import { StatusIcon } from "@/components/mystic/status-icon"

type SignatureProps = {
  /** Rests inside the field and moves up with the first stroke. */
  label: React.ReactNode
  /**
   * Called after every stroke, undo and clear: a picture as `data:image/svg+xml,…`, black on nothing and cut to
   * the ink, for an `<img>` or a server. Null when it is empty.
   */
  onValueChange?: (value: string | null) => void
  /** Names the two buttons, for another language. */
  undoLabel?: string
  clearLabel?: string
  /** What screen readers hear for the field. */
  signedText?: string
  emptyText?: string
  /** One line under the field: help, or what the status means. Makes its own room. */
  message?: React.ReactNode
  status?: FieldStatus
  /** A form gets the same text as `onValueChange`. */
  name?: string
  required?: boolean
  disabled?: boolean
  id?: string
  /** Applies to the whole field, for example its width. */
  className?: string
}

/** How thick the ink is at a point goes with how fast the pen was there. */
type Dot = { x: number; y: number; r: number }
type Stroke = { id: number; dots: Dot[] }

/** The ink, in pixels from the middle of a line to its side. */
const thin = 0.65
const thick = 1.75

/** A place to sign, with a finger, a pen or a mouse. What is taken back is written backwards, as it was written. */
function Signature({
  label,
  onValueChange,
  undoLabel = "Undo the last stroke",
  clearLabel = "Clear",
  signedText = "Signed",
  emptyText = "Not signed yet",
  message: ownMessage,
  status: ownStatus = "idle",
  name,
  required,
  disabled,
  id,
  className,
}: SignatureProps) {
  const { status, message } = useFieldState(name, ownStatus, ownMessage)
  const ids = React.useId()
  const root = React.useRef<HTMLDivElement>(null)
  const pad = React.useRef<HTMLDivElement>(null)
  const wet = React.useRef<SVGPathElement>(null)
  const drawing = React.useRef<{ pointer: number; dots: Dot[]; at: number }>(
    null
  )
  const count = React.useRef(0)
  const [strokes, setStrokes] = React.useState<readonly Stroke[]>([])
  /** On their way back into the pen. */
  const [leaving, setLeaving] = React.useState<readonly Stroke[]>([])
  const [writes, setWrites] = React.useState(false)
  const [size, setSize] = React.useState({ width: 0, height: 0 })
  const value = React.useMemo(() => pictureOf(strokes), [strokes])
  const signed = strokes.length > 0
  const raised = signed || writes
  const still = disabled || status === "loading"

  useFormReset(root, () => {
    setStrokes([])
    setLeaving([])
  })

  // The ink keeps its place on the paper it was written on. Only an empty one takes a new size
  React.useLayoutEffect(() => {
    const element = pad.current
    if (!element || signed) return
    const measure = () =>
      setSize({ width: element.clientWidth, height: element.clientHeight })
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [signed])

  function change(next: readonly Stroke[], gone: readonly Stroke[] = []) {
    setStrokes(next)
    onValueChange?.(pictureOf(next))
    if (gone.length && !prefersReducedMotion())
      setLeaving((before) => [...before, ...gone])
  }

  /** From the window to the paper, which may be drawn smaller than it was. */
  function dotAt(event: PointerEvent, last?: Dot & { at: number }): Dot {
    const box = pad.current!.getBoundingClientRect()
    const scale = Math.min(box.width / size.width, box.height / size.height)
    const x = (event.clientX - box.left) / scale
    const y = (event.clientY - box.top) / scale
    if (event.pointerType === "pen" && event.pressure > 0)
      return { x, y, r: thin + (thick * 1.25 - thin) * event.pressure }
    if (!last) return { x, y, r: (thin + thick) / 2 }
    const time = Math.max(event.timeStamp - last.at, 1)
    const speed = Math.hypot(x - last.x, y - last.y) / time
    const wanted = thick - (thick - thin) * Math.min(speed / 1.6, 1)
    // The ink runs after the pen a little
    return { x, y, r: last.r + (wanted - last.r) * 0.22 }
  }

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.button || still || drawing.current || !size.width) return
    if ((event.target as Element).closest("button")) return
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    drawing.current = {
      pointer: event.pointerId,
      dots: [dotAt(event.nativeEvent)],
      at: event.timeStamp,
    }
    setWrites(true)
    wet.current?.setAttribute("d", inkOf(drawing.current.dots))
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const pen = drawing.current
    if (!pen || pen.pointer !== event.pointerId) return
    const all = event.nativeEvent.getCoalescedEvents?.() ?? []
    for (const one of all.length ? all : [event.nativeEvent]) {
      const last = pen.dots[pen.dots.length - 1]
      const dot = dotAt(one, { ...last, at: pen.at })
      if (Math.hypot(dot.x - last.x, dot.y - last.y) < 1.5) continue
      pen.dots.push(dot)
      pen.at = one.timeStamp
    }
    wet.current?.setAttribute("d", inkOf(pen.dots))
  }

  function onRelease(event: React.PointerEvent<HTMLDivElement>) {
    const pen = drawing.current
    if (!pen || pen.pointer !== event.pointerId) return
    drawing.current = null
    setWrites(false)
    change([...strokes, { id: ++count.current, dots: tapered(pen.dots) }])
  }

  // The stroke is on the paper now, so the one under the pen can go, in the same frame
  React.useLayoutEffect(() => {
    if (!drawing.current) wet.current?.setAttribute("d", "")
  }, [strokes])

  function clear() {
    change([], strokes)
    // The button goes away with the ink
    pad.current?.focus({ preventScroll: true })
  }

  function undo() {
    if (strokes.length === 1) pad.current?.focus({ preventScroll: true })
    change(strokes.slice(0, -1), strokes.slice(-1))
  }

  const button = cn(
    "relative grid size-(--mystic-height-small) cursor-pointer place-items-center rounded-(--mystic-radius-small) text-mystic-mute outline-0 outline-(--mystic-ring) transition-[color,opacity,scale] duration-200 select-none [-webkit-tap-highlight-color:transparent] hover:text-mystic-ink focus-visible:outline-2 active:scale-88 pointer-coarse:after:absolute pointer-coarse:after:-inset-y-1.5 pointer-coarse:after:inset-x-0"
  )

  return (
    <Field.Root
      ref={root}
      data-slot="signature"
      disabled={disabled}
      invalid={status === "error"}
      className={cn("text-start", className)}
    >
      <FieldControl
        data-slot="signature-control"
        status={status}
        disabled={disabled}
        className="h-40"
      >
        <div
          ref={pad}
          id={id}
          role="group"
          tabIndex={still ? -1 : 0}
          aria-labelledby={`${ids}-label ${ids}-state`}
          aria-describedby={message ? `${ids}-message` : undefined}
          aria-disabled={disabled || undefined}
          aria-busy={status === "loading" || undefined}
          data-base-ui-swipe-ignore=""
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onRelease}
          onPointerCancel={onRelease}
          onKeyDown={(event) => {
            if (still || !signed) return
            const undoes =
              event.key.toLowerCase() === "z" &&
              (event.ctrlKey || event.metaKey) &&
              !event.shiftKey
            if (undoes) {
              event.preventDefault()
              undo()
            } else if (event.key === "Backspace" || event.key === "Delete") {
              if (event.target !== event.currentTarget) return
              event.preventDefault()
              clear()
            }
          }}
          className={cn(
            "absolute inset-0 touch-none overflow-clip rounded-[inherit] outline-none select-none [-webkit-tap-highlight-color:transparent]",
            still ? "cursor-not-allowed" : "cursor-crosshair",
            status === "loading" && "cursor-progress"
          )}
        >
          {/* The line to sign on */}
          <span
            aria-hidden="true"
            className="absolute inset-x-(--mystic-pad) bottom-10 h-px bg-(--mystic-guide)"
          />
          <svg
            aria-hidden="true"
            viewBox={`0 0 ${size.width || 1} ${size.height || 1}`}
            preserveAspectRatio="xMinYMin meet"
            className={cn(
              "pointer-events-none absolute inset-0 size-full fill-current transition-opacity duration-200 rtl:[direction:ltr]",
              disabled && "opacity-42"
            )}
          >
            {strokes.map((stroke) => (
              <path key={stroke.id} d={inkOf(stroke.dots)} />
            ))}
            {leaving.map((stroke) => (
              <Rewind
                key={`back-${stroke.id}`}
                dots={stroke.dots}
                onDone={() =>
                  setLeaving((all) => all.filter((one) => one !== stroke))
                }
              />
            ))}
            <path ref={wet} />
          </svg>
          <span id={`${ids}-state`} className="sr-only">
            {signed ? signedText : emptyText}
          </span>
        </div>
        <span
          id={`${ids}-label`}
          className={cn(
            fieldLabel,
            "max-w-[calc(100%-6rem)]",
            raised && "-translate-y-2 scale-[.857]",
            disabled && "cursor-not-allowed"
          )}
        >
          {label}
        </span>
        {status === "idle" ? null : (
          <StatusIcon
            status={status}
            className="pointer-events-none absolute end-(--mystic-pad) bottom-3 text-mystic-mute"
          />
        )}
        <div
          inert={!signed || still || writes}
          className={cn(
            "absolute end-2 top-2 flex gap-1 transition-opacity duration-200 motion-reduce:transition-none",
            (!signed || still) && "opacity-0"
          )}
        >
          <button
            type="button"
            data-inner=""
            aria-label={undoLabel}
            onClick={undo}
            className={button}
          >
            <UndoIcon />
          </button>
          <button
            type="button"
            data-inner=""
            aria-label={clearLabel}
            onClick={clear}
            className={button}
          >
            <CloseIcon />
          </button>
        </div>
        {name || required ? (
          <input
            aria-hidden="true"
            tabIndex={-1}
            name={name}
            value={value ?? ""}
            required={required}
            disabled={disabled}
            onChange={() => {}}
            onFocus={() => pad.current?.focus()}
            className="pointer-events-none absolute inset-x-4 bottom-0 -z-1 h-px opacity-0"
          />
        ) : null}
      </FieldControl>
      <div id={`${ids}-message`}>
        <FieldMessage status={status}>{message}</FieldMessage>
      </div>
    </Field.Root>
  )
}

/** The pen goes back over the line, and takes the ink with it. */
function Rewind({ dots, onDone }: { dots: Dot[]; onDone: () => void }) {
  const path = React.useRef<SVGPathElement>(null)
  const done = React.useEffectEvent(onDone)

  React.useLayoutEffect(() => {
    const start = performance.now()
    const time = Math.min(260 + dots.length * 1.5, 520)
    let frame = 0
    const step = (now: number) => {
      const part = Math.min(Math.max((now - start) / time, 0), 1)
      if (part === 1) return done()
      // Starts softly and stops softly
      const eased = part * part * (3 - 2 * part)
      const left = Math.max(Math.round(dots.length * (1 - eased)), 1)
      path.current?.setAttribute("d", inkOf(dots.slice(0, left)))
      frame = requestAnimationFrame(step)
    }
    path.current?.setAttribute("d", inkOf(dots))
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [dots])

  return <path ref={path} />
}

/** The pen leaves the paper, and the line runs out thin. */
function tapered(dots: Dot[]) {
  if (dots.length < 6) return dots
  const from = dots.length - 5
  return dots.map((dot, index) =>
    index < from
      ? dot
      : {
          ...dot,
          r: Math.max(dot.r * (1 - ((index - from + 1) / 5) * 0.6), 0.45),
        }
  )
}

const short = (number: number) => Math.round(number * 10) / 10

/**
 * The outline of a line that is thicker in some places than in others: along one side, around the end, and
 * back along the other. Everything runs the same way round, so where the line crosses itself it stays filled.
 */
function inkOf(dots: readonly Dot[]) {
  const [head] = dots
  if (!head) return ""
  const tail = dots[dots.length - 1]
  const circle = ({ x, y, r }: Dot) =>
    `M${short(x - r)} ${short(y)}a${short(r)} ${short(r)} 0 1 1 ${short(2 * r)} 0a${short(r)} ${short(r)} 0 1 1 ${short(-2 * r)} 0Z`
  if (dots.length === 1) return circle({ ...head, r: head.r * 1.4 })

  const left: [number, number][] = []
  const right: [number, number][] = []
  let turns = ""
  dots.forEach((dot, index) => {
    const before = dots[index - 1] ?? dot
    const after = dots[index + 1] ?? dot
    const [ax, ay] = [dot.x - before.x, dot.y - before.y]
    const [bx, by] = [after.x - dot.x, after.y - dot.y]
    // Where the pen turns around, a round joint fills the corner
    if (ax * bx + ay * by < 0) turns += circle(dot)
    const [x, y] = [after.x - before.x, after.y - before.y]
    const long = Math.hypot(x, y) || 1
    const [nx, ny] = [(y / long) * dot.r, (-x / long) * dot.r]
    left.push([dot.x + nx, dot.y + ny])
    right.push([dot.x - nx, dot.y - ny])
  })
  const along = (side: [number, number][]) => {
    let path = ""
    for (let index = 1; index < side.length - 1; index++) {
      const [x, y] = side[index]
      const [nx, ny] = side[index + 1]
      path += `Q${short(x)} ${short(y)} ${short((x + nx) / 2)} ${short((y + ny) / 2)}`
    }
    const [x, y] = side[side.length - 1]
    return `${path}L${short(x)} ${short(y)}`
  }
  const back = right.reverse()
  const cap = (r: number, [x, y]: [number, number]) =>
    `A${short(r)} ${short(r)} 0 0 1 ${short(x)} ${short(y)}`
  return `M${short(left[0][0])} ${short(left[0][1])}${along(left)}${cap(tail.r, back[0])}${along(back)}${cap(head.r, left[0])}Z${turns}`
}

/** A picture that is as large as the ink, with a little room around it. */
function pictureOf(strokes: readonly Stroke[]) {
  const dots = strokes.flatMap((stroke) => stroke.dots)
  if (!dots.length) return null
  const room = 6
  let [left, top, right, bottom] = [Infinity, Infinity, -Infinity, -Infinity]
  for (const { x, y } of dots) {
    left = Math.min(left, x)
    top = Math.min(top, y)
    right = Math.max(right, x)
    bottom = Math.max(bottom, y)
  }
  const [x, y] = [Math.floor(left - room), Math.floor(top - room)]
  const [width, height] = [
    Math.ceil(right + room) - x,
    Math.ceil(bottom + room) - y,
  ]
  const ink = strokes.map((stroke) => inkOf(stroke.dots)).join("")
  const picture = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${x} ${y} ${width} ${height}"><path d="${ink}"/></svg>`
  return `data:image/svg+xml,${encodeURIComponent(picture)}`
}

export { Signature, type SignatureProps }
