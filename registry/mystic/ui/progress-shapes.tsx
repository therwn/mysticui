"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { prefersReducedMotion, shake } from "@/lib/mystic-motion"
import { createGlide, PIECE, type Glide } from "@/lib/mystic-glide"
import { StatusIcon } from "@/components/mystic/status-icon"

type ShapeProps = {
  /** From 0 to 1. null while nobody can tell. */
  share: number | null
  status: "idle" | "success" | "error"
}

/** What it looks like once it is done or has stopped, and before that. */
const ink =
  "text-mystic-ink transition-colors duration-300 group-data-[status=error]/progress:text-mystic-error group-data-[status=success]/progress:text-mystic-success forced-colors:text-[Highlight]"

const slot =
  "text-(--mystic-ahead) contrast-more:text-mystic-mute forced-colors:text-[GrayText]"

/** Calls `paint` on every frame on the way to a new share. */
function useGlide(
  { share, status }: ShapeProps,
  paint: (element: HTMLElement, glide: Glide) => void
) {
  const element = React.useRef<HTMLDivElement>(null)
  const glide = React.useRef<ReturnType<typeof createGlide>>(null)

  React.useLayoutEffect(() => {
    const target = element.current
    if (!target) return
    const own = createGlide(
      target,
      (now) => paint(target, now),
      prefersReducedMotion()
    )
    glide.current = own
    return () => own.stop()
  }, [paint])
  React.useLayoutEffect(() => {
    glide.current?.to(share, status !== "idle")
  }, [share, status])

  return element
}

const paintLine = (element: HTMLElement, { from, to }: Glide) => {
  element.style.setProperty("--mystic-from", from.toFixed(5))
  element.style.setProperty("--mystic-reach", to.toFixed(5))
}

/**
 * A thin bar that flows. Success runs through it from the start. An error has no direction: the bar stays
 * where it stopped, and all of it turns red at once, like any other control.
 *
 * The track cuts the bar on all sides, as it is the one box that does not move and so sits on whole pixels.
 * What moves in it is 4px longer at each end, so its own corners never lie on those of the track. Both moving
 * boxes are layers of their own: painted in place, a shrinking bar would leave the soft edge of its end behind
 * as a trail of dots. The green exists only once the work is done, and the bar cuts it.
 */
function Line({ share, status }: ShapeProps) {
  const bar = useGlide({ share, status }, paintLine)
  const [start] = React.useState(
    () =>
      ({
        "--mystic-from": 0,
        "--mystic-reach": share ?? PIECE,
      }) as React.CSSProperties
  )

  return (
    <div
      ref={bar}
      data-slot="progress-line"
      className="mystic-well relative h-1.5 overflow-clip rounded-[3px] [--mystic-well:var(--mystic-track)] contrast-more:shadow-[inset_0_0_0_1px_var(--mystic-mute)] rtl:-scale-x-100 forced-colors:border"
      style={start}
    >
      <div className="absolute inset-y-0 left-0 -right-1 translate-x-[calc((var(--mystic-reach)-1)*100%)] overflow-clip rounded-r-[3px] will-change-transform">
        <div
          className={cn(
            "absolute inset-y-0 -inset-x-1 translate-x-[calc((var(--mystic-from)+1-var(--mystic-reach))*(100%-8px))] rounded-l-[3px] bg-mystic-ink will-change-transform [transition:background-color_.28s_ease] motion-reduce:transition-none forced-colors:bg-[Highlight]",
            // Only once the green has run over it
            status === "success" &&
              "overflow-clip bg-mystic-success [transition:background-color_.1s_.82s]",
            status === "error" && "bg-mystic-error",
            share === null && "motion-reduce:mystic-breathe"
          )}
        >
          {/* A plain box that slides in. A gradient would be a new kind of drawing, and Chrome stops to prepare it */}
          {status === "success" && (
            <div className="absolute inset-0 bg-mystic-success [transition:translate_.7s_.12s_cubic-bezier(.4,0,.2,1)] motion-reduce:transition-none forced-colors:hidden starting:-translate-x-full" />
          )}
        </div>
      </div>
    </div>
  )
}

const paintPlate = (element: HTMLElement, { to, turn }: Glide) => {
  element.style.setProperty("--mystic-reach", to.toFixed(5))
  element.style.setProperty("--mystic-turn", turn.toFixed(4))
}

/**
 * The row of an upload. A plate as large as a button holds the ring and grows along the row, under the
 * words. An arrow stands in the ring, and rises for as long as something is really on its way.
 */
function Upload({
  share,
  status,
  children,
}: ShapeProps & { children: React.ReactNode }) {
  const row = useGlide({ share: share ?? 0, status }, paintPlate)
  const [start] = React.useState(
    () =>
      ({
        "--mystic-reach": share ?? 0,
        "--mystic-turn": 0,
      }) as React.CSSProperties
  )
  const running = status === "idle" && share === null

  const last = React.useRef(status)
  React.useLayoutEffect(() => {
    if (last.current === status) return
    last.current = status
    if (status === "error" && row.current && !prefersReducedMotion()) {
      shake(row.current)
    }
  }, [status, row])

  return (
    <div
      ref={row}
      data-slot="progress-upload"
      className="mystic-well relative flex min-h-(--mystic-height-control) items-center rounded-(--mystic-radius-control) contrast-more:shadow-[inset_0_0_0_1px_var(--mystic-mute)] forced-colors:border"
      style={start}
    >
      <div className="pointer-events-none absolute inset-1">
        <div className="mystic-knob h-full w-[calc(var(--mystic-height-button)+(100%-var(--mystic-height-button))*var(--mystic-reach))] rounded-(--mystic-radius-button)" />
      </div>
      <span
        aria-hidden="true"
        // The stone is never smaller than this place, so the words keep 8px from its edge
        className="relative m-1 me-2 grid size-(--mystic-height-button) shrink-0 place-items-center"
      >
        <StatusIcon
          status="loading"
          className={cn(
            "absolute size-6 transition-opacity duration-300",
            !running && "opacity-0 [&_*]:[animation-play-state:paused]!"
          )}
        />
        <StatusIcon
          measured
          status={status === "idle" ? "loading" : status}
          className={cn(
            "absolute size-6 transition-[opacity,color] duration-300",
            running && "opacity-0"
          )}
        />
        {/* The arrow melts away at the top of the ring, and the next one comes in at the bottom. Each one
            fades by itself: a mask over both makes Chrome stop when the row first comes into view */}
        <span
          className={cn(
            "absolute size-4 [transition:opacity_.2s_ease,translate_.3s_ease] motion-reduce:transition-none",
            status !== "idle" && "-translate-y-1 opacity-0"
          )}
        >
          <span className="absolute inset-0 -translate-y-[calc(var(--mystic-turn)*0.6875rem)]">
            <Arrow className="opacity-[calc(1-var(--mystic-turn)*1.8)]" />
            <Arrow className="-mt-1.25 opacity-[calc(var(--mystic-turn)*1.8-0.8)]" />
          </span>
        </span>
      </span>
      {children}
    </div>
  )
}

function Arrow({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("block size-4", className)}
    >
      <path d="M8 11.4V4.8M5.1 7.5 8 4.6l2.9 2.9" />
    </svg>
  )
}

/** For a StatusIcon that is drawn when the bar gets to the end, not before. */
const arriving =
  "[&_circle]:[transition-delay:.3s]! [&_path]:[transition-delay:.55s]! starting:[&_circle]:[--mystic-open:1]! starting:[&_path]:[stroke-dashoffset:1]! starting:[&_path]:opacity-0!"

const SIDE = 7
const STONES = SIDE * SIDE

/** The order in which the stones land: always on another stone or on the ground, never far ahead. */
const order = (() => {
  const piles = Array<number>(SIDE).fill(0)
  const places = Array<number>(STONES)
  let seed = 11
  for (let stone = 0; stone < STONES; stone++) {
    const open = piles.flatMap((height, column) =>
      height < SIDE && height <= Math.min(...piles) + 1 ? [column] : []
    )
    seed = (seed * 137 + 71) % 1009
    const column = open[seed % open.length]
    piles[column] += 1
    places[(SIDE - piles[column]) * SIDE + column] = stone
  }
  return places
})()

const picture = (rows: string[]) =>
  [...rows.join("")].map((sign) => sign === "x")

/** What the stones draw at the end. */
const pictures = {
  success: picture([
    ".......",
    "......x",
    ".....x.",
    "x...x..",
    ".x.x...",
    "..x....",
    ".......",
  ]),
  error: picture([
    "...x...",
    "...x...",
    "...x...",
    "...x...",
    ".......",
    "...x...",
    ".......",
  ]),
}

/** Stones that fall into a square and pile up. At the end they draw the result themselves. */
function Stones({ share, status }: ShapeProps) {
  const count =
    status === "success"
      ? STONES
      : share === null
        ? 0
        : share >= 1
          ? STONES
          : Math.min(Math.ceil(share * STONES), STONES - 1)

  // Several that land at once land one after the other
  const [shown, setShown] = React.useState(count)
  const [first, setFirst] = React.useState(count)
  const [wasStatus, setWasStatus] = React.useState(status)
  const [turned, setTurned] = React.useState(false)
  if (shown !== count) {
    setShown(count)
    setFirst(Math.min(shown, count))
  }
  if (wasStatus !== status) {
    setWasStatus(status)
    setTurned(status !== "idle")
    if (shown === count) setFirst(count)
  }
  const gap = Math.min(30, 420 / Math.max(count - first, 1))
  const drawn = status === "idle" ? null : pictures[status]
  // The picture appears once the last stone lies
  const landed = count > first ? 620 : 60

  return (
    <svg
      data-slot="progress-stones"
      viewBox="0 0 36 36"
      aria-hidden="true"
      className="block size-9 shrink-0 fill-current"
    >
      <g className={slot}>
        {order.map((_, place) => (
          <rect key={place} {...at(place)} />
        ))}
      </g>
      {share === null && status === "idle" ? (
        <g className={cn(ink, "motion-reduce:hidden")}>
          {Array.from({ length: SIDE }, (_, column) => (
            <rect
              key={column}
              {...at(column)}
              className="mystic-rain"
              style={{
                animationDuration: `${1.15 + ((column * 5) % 7) * 0.11}s`,
                animationDelay: `${-((column * 3) % 7) * 0.23}s`,
              }}
            />
          ))}
        </g>
      ) : null}
      <g className={ink}>
        {order.map((stone, place) => {
          const row = Math.floor(place / SIDE)
          const away = Math.hypot(row - 3, (place % SIDE) - 3)
          const part = drawn?.[place]
          return (
            <rect
              key={place}
              {...at(place)}
              data-lies={stone < count || part ? "" : undefined}
              data-faint={drawn && !part ? "" : undefined}
              className={cn("mystic-stone", turned && "mystic-hop")}
              style={
                {
                  "--row": row,
                  "--fall": `${stone >= first && stone < count ? Math.round((stone - first) * gap) : 0}ms`,
                  "--turn": `${Math.round(landed + away * 45)}ms`,
                } as React.CSSProperties
              }
            />
          )
        })}
      </g>
    </svg>
  )
}

const at = (place: number) => ({
  x: 1 + (place % SIDE) * 5,
  y: 1 + Math.floor(place / SIDE) * 5,
  width: 4,
  height: 4,
  rx: 1.25,
})

export { arriving, Line, Stones, Upload, type ShapeProps }
