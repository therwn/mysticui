"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { qrOf, type QRLevel } from "@/lib/mystic-qr"

type QRCodeProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** An address or any other text. The shorter it is, the larger are the squares. */
  value: string
  /** What happens when it is scanned: "Opens the menu of the café". */
  label: string
  /** The width with its margin, in pixels. */
  size?: number
  /** How much of it may be covered or dirty: 7, 15, 25 or 30 percent. With `children` it is always `H`. */
  level?: QRLevel
  /** Round squares, or plain ones for a bad printer. */
  shape?: "round" | "square"
  /** A sign for the middle, up to a fifth of the width. */
  children?: React.ReactNode
}

/* A camera wants four empty squares around it */
const MARGIN = 4

/** One path for all squares. Those that touch melt into each other, and only free corners are round. */
function drawingOf(
  squares: boolean[][],
  round: boolean,
  wanted: (x: number, y: number) => boolean
) {
  const size = squares.length
  const on = (x: number, y: number) => squares[y]?.[x] ?? false
  const inCorner = (x: number, y: number) =>
    (x < 7 || x >= size - 7) && y < 7 ? true : x < 7 && y >= size - 7
  const r = round ? 0.5 : 0
  let path = ""
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      if (!on(x, y) || !wanted(x, y) || (round && inCorner(x, y))) continue
      const [up, down, left, right] = [
        on(x, y - 1),
        on(x, y + 1),
        on(x - 1, y),
        on(x + 1, y),
      ]
      const a = up || left ? 0 : r
      const b = up || right ? 0 : r
      const c = down || right ? 0 : r
      const d = down || left ? 0 : r
      path += `M${x + a} ${y}h${1 - a - b}${b ? `a${b} ${b} 0 0 1 ${b} ${b}` : ""}v${1 - b - c}${c ? `a${c} ${c} 0 0 1 ${-c} ${c}` : ""}h${c + d - 1}${d ? `a${d} ${d} 0 0 1 ${-d} ${-d}` : ""}v${a + d - 1}${a ? `a${a} ${a} 0 0 1 ${a} ${-a}` : ""}z`
    }
  return path
}

const box = (x: number, y: number, size: number, r: number) =>
  `M${x + r} ${y}h${size - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${size - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - size}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - size}a${r} ${r} 0 0 1 ${r} ${-r}z`

/** A code that a phone is pointed at. Always dark on light, because many cameras read nothing else. */
function QRCode({
  value,
  label,
  size = 176,
  level = "M",
  shape = "round",
  className,
  style,
  children,
  ...props
}: QRCodeProps) {
  const strong = children ? "H" : level
  const [now, setNow] = React.useState({ value, strong })
  const [before, setBefore] = React.useState<typeof now | null>(null)
  if (now.value !== value || now.strong !== strong) {
    setBefore(now)
    setNow({ value, strong })
  }

  const dark = React.useMemo(() => qrOf(value, strong), [value, strong])
  const old = React.useMemo(
    () => (before ? qrOf(before.value, before.strong) : null),
    [before]
  )
  const count = dark?.length ?? 21
  const round = shape === "round"

  const drawn = React.useMemo(() => {
    if (!dark) return null
    const size = dark.length
    // The sign in the middle keeps a free place of an odd number of squares
    const hole = children ? Math.floor((size * 0.24) / 2) * 2 + 1 : 0
    const start = (size - hole) / 2
    const free = (x: number, y: number) =>
      x < start || x >= size - start || y < start || y >= size - start
    const same = old?.length === size ? old : null
    const was = (x: number, y: number) => same?.[y][x] ?? false
    return {
      stays: drawingOf(dark, round, (x, y) => free(x, y) && was(x, y)),
      comes: drawingOf(dark, round, (x, y) => free(x, y) && !was(x, y)),
      goes: same
        ? drawingOf(same, round, (x, y) => free(x, y) && !dark[y][x])
        : "",
      corners: round
        ? [
            [0, 0],
            [size - 7, 0],
            [0, size - 7],
          ]
            .map(
              ([x, y]) =>
                box(x, y, 7, 2) +
                box(x + 1, y + 1, 5, 1.25) +
                box(x + 2, y + 2, 3, 0.9)
            )
            .join("")
        : "",
    }
  }, [dark, old, round, children])

  return (
    <div
      data-slot="qr-code"
      role="img"
      aria-label={drawn ? label : `${label}. The text is too long for a code`}
      className={cn(
        "relative aspect-square max-w-full shrink-0 rounded-(--mystic-radius-control) bg-(--mystic-qr-paper) text-(--mystic-qr-ink) shadow-[inset_0_0_0_1px_var(--mystic-edge)] forced-color-adjust-none",
        className
      )}
      style={{ width: size, ...style }}
      {...props}
    >
      {drawn ? (
        <svg
          viewBox={`${-MARGIN} ${-MARGIN} ${count + 2 * MARGIN} ${count + 2 * MARGIN}`}
          fill="currentColor"
          // Plain squares have to meet without a light line between them
          shapeRendering={round ? undefined : "crispEdges"}
          aria-hidden="true"
          className="block size-full"
        >
          <path d={drawn.corners} fillRule="evenodd" />
          <path d={drawn.stays} />
          {/* What is the same in both codes stays. The rest changes over */}
          <path
            key={`${value} ${strong}`}
            d={drawn.comes}
            className={old ? "mystic-qr-in" : undefined}
          />
          {drawn.goes ? (
            <path
              key={`${before?.value} ${before?.strong} goes`}
              d={drawn.goes}
              className="mystic-qr-out"
            />
          ) : null}
        </svg>
      ) : (
        <span className="absolute inset-0 grid place-items-center p-4 text-center text-[0.8125rem]/5 opacity-70">
          Too long for a code
        </span>
      )}
      {children && drawn ? (
        <span className="absolute inset-0 grid place-items-center">
          <span
            className="grid place-items-center overflow-clip"
            style={{ width: `${(18 * count) / (count + 2 * MARGIN)}%` }}
          >
            {children}
          </span>
        </span>
      ) : null}
    </div>
  )
}

export { QRCode, type QRCodeProps }
