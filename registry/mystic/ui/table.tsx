"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { pageLanguage } from "@/lib/mystic-language"
import {
  prefersReducedMotion,
  speedOf,
  springOn,
  springTo,
} from "@/lib/mystic-motion"
import { CheckboxMark } from "@/components/mystic/checkbox"
import { fadeSides } from "@/components/mystic/list"
import { RollingNumber } from "@/components/mystic/rolling-number"
import { Skeleton, useSkeletonLight } from "@/components/mystic/skeleton"

type TableSort = { column: string; direction: "asc" | "desc" }

type SortValue = string | number | boolean | Date | null | undefined

type TableColumn<Row> = {
  id: string
  header: React.ReactNode
  cell: (row: Row) => React.ReactNode
  /** What it is sorted by. `true` when the rows come sorted from elsewhere, see `onSortChange`. */
  sortBy?: ((row: Row) => SortValue) | true
  /** `end` is for numbers. */
  align?: "start" | "end"
  /** Any CSS width. Without one, it follows what is in it. */
  width?: string
  /** Left out while the table itself is narrower than 384, 512 or 672px. */
  from?: "sm" | "md" | "lg"
  /** Below the rows, for example a total. */
  footer?: React.ReactNode
}

type TableProps<Row> = Omit<React.ComponentProps<"div">, "children"> & {
  /** What it lists, for screen readers. */
  label: string
  columns: readonly TableColumn<Row>[]
  rows: readonly Row[]
  /** What tells one row from the others, for as long as it is there. */
  rowKey: (row: Row) => string
  sort?: TableSort | null
  defaultSort?: TableSort | null
  onSortChange?: (sort: TableSort) => void
  /** The language that text is sorted in. Without it, the one of the page. */
  locale?: string
  /** The keys of the chosen rows. This, `defaultSelected` or `onSelectedChange` adds a checkbox to each row. */
  selected?: readonly string[]
  defaultSelected?: readonly string[]
  onSelectedChange?: (selected: string[]) => void
  /** The name of a row for the screen reader, on its checkbox. */
  rowLabel?: (row: Row) => string
  selectAllLabel?: string
  /** Buttons that take the place of the headings while rows are chosen. Small ghost buttons fit. */
  actions?: React.ReactNode
  /** Stands before `actions`. */
  selectedText?: (count: number) => string
  /** Without rows a skeleton is shown. With rows, they step back until the new ones are there. */
  loading?: boolean
  /** Shown in place of the rows when there are none. */
  empty?: React.ReactNode
  /** Keeps the room of this many rows, so that nothing below moves on a shorter page. */
  minRows?: number
}

function Table<Row>({
  label,
  columns,
  rows,
  rowKey,
  sort: givenSort,
  defaultSort = null,
  onSortChange,
  locale,
  selected: givenSelected,
  defaultSelected,
  onSelectedChange,
  rowLabel,
  selectAllLabel = "Select all",
  actions,
  selectedText = (count) => `${count} selected`,
  loading = false,
  empty = "Nothing here yet",
  minRows = 0,
  className,
  ...props
}: TableProps<Row>) {
  const root = React.useRef<HTMLDivElement>(null)
  const body = React.useRef<HTMLTableSectionElement>(null)
  const last = React.useRef<string>(null)

  const [ownSort, setOwnSort] = React.useState(defaultSort)
  const sort = givenSort === undefined ? ownSort : givenSort
  const shown = React.useMemo(
    () => sortRows(rows, columns, sort, locale),
    [rows, columns, sort, locale]
  )

  const selectable =
    givenSelected !== undefined ||
    defaultSelected !== undefined ||
    onSelectedChange !== undefined
  const [ownSelected, setOwnSelected] = React.useState(defaultSelected ?? [])
  const selected = new Set(givenSelected ?? ownSelected)
  const keys = shown.map(rowKey)
  const here = keys.filter((key) => selected.has(key))

  const waiting = loading && rows.length === 0
  const span = columns.length + (selectable ? 1 : 0)
  // The headings make room for what can be done with the chosen rows
  const acting = Boolean(actions) && selected.size > 0
  const [count, setCount] = React.useState(selected.size)
  if (acting && count !== selected.size) setCount(selected.size)

  function select(next: Iterable<string>) {
    const list = [...next]
    setOwnSelected(list)
    onSelectedChange?.(list)
  }

  function toggle(key: string, range: boolean) {
    const on = !selected.has(key)
    const from = range && last.current ? keys.indexOf(last.current) : -1
    const to = keys.indexOf(key)
    const touched =
      from < 0 ? [key] : keys.slice(Math.min(from, to), Math.max(from, to) + 1)
    const next = new Set(selected)
    touched.forEach((one) => (on ? next.add(one) : next.delete(one)))
    last.current = key
    select(next)
  }

  function sortBy(column: string) {
    const next: TableSort = {
      column,
      direction:
        sort?.column === column && sort.direction === "asc" ? "desc" : "asc",
    }
    setOwnSort(next)
    onSortChange?.(next)
  }

  useSkeletonLight(root, waiting)
  useColumns(root, columns, waiting ? "" : keys.join("\n"))
  useTravel(body, keys)
  const patch = usePatch(body, keys)
  const room = useRoom(body, minRows, waiting ? 0 : shown.length)
  const wide = useSides(root)

  return (
    <div
      ref={root}
      data-slot="table"
      aria-busy={loading || undefined}
      className={cn(
        "@container/table relative w-full text-start text-sm/5 text-mystic-ink",
        className
      )}
      {...props}
    >
      <div
        data-slot="table-scroll"
        {...(wide ? { role: "region", "aria-label": label, tabIndex: 0 } : {})}
        onScroll={(event) => fadeSides(event.currentTarget)}
        className="relative overflow-x-auto overflow-y-clip overscroll-x-contain rounded-(--mystic-radius-button) mystic-fade-sides outline-0 outline-offset-2 outline-(--mystic-ring) [scrollbar-color:var(--mystic-grabber)_transparent] [scrollbar-width:thin] focus-visible:outline-2"
      >
        <div className="relative inline-block min-w-full align-top">
          <div
            ref={patch}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 rounded-(--mystic-radius-button) bg-(--mystic-fill) opacity-0 shadow-[inset_0_0_0_1px_var(--mystic-edge),inset_0_1px_1px_var(--mystic-hi)] transition-[translate,height,opacity] duration-(--mystic-duration-fast) ease-mystic motion-reduce:transition-none"
          />
          <table className="relative w-full border-separate border-spacing-0">
            <caption className="sr-only">{label}</caption>
            <thead>
              <tr className="h-(--mystic-height-button)">
                {selectable ? (
                  <th scope="col" className="w-12 p-0">
                    <span data-slot="choice-row" className={markPlace}>
                      <CheckboxMark
                        aria-label={selectAllLabel}
                        checked={keys.length > 0 && here.length === keys.length}
                        indeterminate={
                          here.length > 0 && here.length < keys.length
                        }
                        disabled={keys.length === 0}
                        className={markReach}
                        onCheckedChange={() => {
                          const all = here.length === keys.length
                          const next = new Set(selected)
                          keys.forEach((key) =>
                            all ? next.delete(key) : next.add(key)
                          )
                          select(next)
                        }}
                      />
                    </span>
                  </th>
                ) : null}
                {columns.map((column) => (
                  <Heading
                    key={column.id}
                    column={column}
                    sort={sort}
                    hidden={acting}
                    onSort={() => sortBy(column.id)}
                  />
                ))}
              </tr>
            </thead>
            <tbody
              ref={body}
              className={cn(
                "transition-opacity duration-300",
                loading && !waiting && "pointer-events-none opacity-45"
              )}
            >
              {waiting
                ? Array.from({ length: minRows || 5 }, (_, row) => (
                    <tr
                      key={`waiting-${row}`}
                      className="h-(--mystic-height-control)"
                    >
                      {selectable ? (
                        <td className="p-0">
                          <Skeleton className="mx-auto size-5" />
                        </td>
                      ) : null}
                      {columns.map((column, at) => (
                        <td key={column.id} className={cellClass(column)}>
                          <Skeleton
                            className={cn(
                              "h-3 max-w-40",
                              column.align === "end" && "ms-auto"
                            )}
                            style={{ width: `${widths[(row * 3 + at) % 5]}%` }}
                          />
                        </td>
                      ))}
                    </tr>
                  ))
                : shown.map((row, index) => {
                    const key = keys[index]
                    const chosen = selected.has(key)
                    return (
                      <tr
                        key={key}
                        data-key={key}
                        data-selected={chosen ? "" : undefined}
                        // Rows side by side share one patch, and only its ends are round
                        data-first={
                          chosen && !selected.has(keys[index - 1])
                            ? ""
                            : undefined
                        }
                        data-last={
                          chosen && !selected.has(keys[index + 1])
                            ? ""
                            : undefined
                        }
                        className={cn(rowClass, selectable && "cursor-pointer")}
                        onClick={(event) => {
                          if (!selectable || meantForInner(event)) return
                          toggle(key, event.shiftKey)
                        }}
                        // Shift and a click choose rows here, not text
                        onMouseDown={(event) => {
                          if (selectable && event.shiftKey)
                            event.preventDefault()
                        }}
                      >
                        {selectable ? (
                          <td className={cn(edgeClass, "w-12 p-0")}>
                            <span data-slot="choice-row" className={markPlace}>
                              <CheckboxMark
                                aria-label={rowLabel?.(row) ?? key}
                                checked={chosen}
                                className={markReach}
                                onCheckedChange={(_, details) =>
                                  toggle(
                                    key,
                                    "shiftKey" in details.event &&
                                      Boolean(details.event.shiftKey)
                                  )
                                }
                              />
                            </span>
                          </td>
                        ) : null}
                        {columns.map((column) => (
                          <td
                            key={column.id}
                            className={cn(edgeClass, cellClass(column))}
                          >
                            {column.cell(row)}
                          </td>
                        ))}
                      </tr>
                    )
                  })}
              {!waiting && shown.length === 0 ? (
                <tr key="empty">
                  <td
                    colSpan={span}
                    className="px-(--mystic-pad) py-[calc(0.875rem+var(--mystic-half))] text-pretty text-mystic-mute"
                  >
                    {loading ? null : empty}
                  </td>
                </tr>
              ) : null}
            </tbody>
            {columns.some((column) => column.footer !== undefined) ? (
              <tfoot>
                <tr className="h-(--mystic-height-control)">
                  {selectable ? <td className={footClass} /> : null}
                  {columns.map((column) => (
                    <td
                      key={column.id}
                      className={cn(footClass, cellClass(column))}
                    >
                      {column.footer}
                    </td>
                  ))}
                </tr>
              </tfoot>
            ) : null}
          </table>
          <div aria-hidden="true" style={{ height: room }} />
        </div>
      </div>
      {actions ? (
        <div
          inert={!acting}
          className={cn(
            "absolute top-0 right-0 left-12 flex h-(--mystic-height-button) items-center justify-between gap-3 transition-[opacity,translate] duration-250 ease-out motion-reduce:transition-none rtl:right-12 rtl:left-0",
            !acting && "translate-y-1 opacity-0"
          )}
        >
          <span
            className="flex min-w-0 px-(--mystic-pad) font-medium"
            aria-live="polite"
          >
            <RollingNumber value={count}>{selectedText(count)}</RollingNumber>
          </span>
          <span className="flex shrink-0 items-center gap-1 pe-1">
            {actions}
          </span>
        </div>
      ) : null}
    </div>
  )
}

const widths = [72, 46, 84, 58, 66]

const markPlace =
  "relative grid h-(--mystic-height-button) w-12 place-items-center"

/** The box takes presses around it, over the whole cell. */
const markReach =
  "after:absolute after:-inset-2.5 pointer-coarse:after:-inset-3"

const from = {
  sm: "@max-sm/table:hidden",
  md: "@max-lg/table:hidden",
  lg: "@max-2xl/table:hidden",
}

const cellClass = (
  column: Pick<TableColumn<never>, "align" | "from" | "width">
) =>
  cn(
    // 48px with an avatar or a small button in it, as without
    // Text stays on its line, so that rows are as high as while they were loading
    "px-(--mystic-pad) py-(--mystic-pad-row) whitespace-nowrap",
    // A width that was asked for holds against long text, which can then be cut
    column.width && "max-w-0",
    column.align === "end" ? "text-end tabular-nums" : "text-start",
    column.from && from[column.from]
  )

const rowClass =
  "group/row h-(--mystic-height-control) [--line:var(--mystic-edge)] hover:[--line:transparent] data-selected:[--line:transparent] [:hover+&]:[--line:transparent] [[data-selected]+&]:[--line:transparent]"

/** The hairline above a row, and the patch of the chosen ones. Both keep clear of the plate under the pointer. */
const edgeClass =
  "[transition:background-color_.25s_ease,box-shadow_.2s_ease,border-radius_var(--mystic-duration-fast)_var(--mystic-ease)] shadow-[inset_0_1px_0_var(--line)] group-data-selected/row:bg-(--mystic-picked) group-data-first/row:first:rounded-ss-(--mystic-radius-button) group-data-first/row:last:rounded-se-(--mystic-radius-button) group-data-last/row:first:rounded-es-(--mystic-radius-button) group-data-last/row:last:rounded-ee-(--mystic-radius-button) motion-reduce:transition-none"

const footClass = "shadow-[inset_0_1px_0_var(--mystic-edge)] font-medium"

function Heading<Row>({
  column,
  sort,
  hidden,
  onSort,
}: {
  column: TableColumn<Row>
  sort: TableSort | null
  hidden: boolean
  onSort: () => void
}) {
  const active = sort?.column === column.id
  const end = column.align === "end"
  const face = cn(
    "transition-[opacity,color] duration-250",
    hidden && "opacity-0"
  )

  return (
    <th
      scope="col"
      data-column={column.id}
      style={{ width: column.width }}
      aria-sort={
        active
          ? sort.direction === "asc"
            ? "ascending"
            : "descending"
          : undefined
      }
      inert={hidden}
      className={cn(
        "px-(--mystic-pad) py-0 text-[0.8125rem]/5 font-normal whitespace-nowrap text-mystic-mute",
        end ? "text-end" : "text-start",
        column.from && from[column.from]
      )}
    >
      {column.sortBy ? (
        <button
          type="button"
          onClick={onSort}
          className={cn(
            "group/sort relative -mx-1.5 inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg px-1.5 outline-0 outline-(--mystic-ring) select-none [-webkit-tap-highlight-color:transparent] after:absolute after:-inset-1.5 pointer-coarse:after:-inset-y-2 hover:text-mystic-ink focus-visible:outline-2",
            end && "flex-row-reverse",
            active && "text-mystic-ink",
            face
          )}
        >
          {column.header}
          {/* Points the way the values go. It turns over instead of being swapped */}
          <svg
            viewBox="0 0 16 16"
            aria-hidden="true"
            className={cn(
              "size-3.5 fill-none stroke-current stroke-[1.75] transition-[rotate,opacity,scale] [transition-duration:calc(var(--mystic-duration)*var(--mystic-icons,1))] ease-mystic [stroke-linecap:round] [stroke-linejoin:round] motion-reduce:transition-none",
              active
                ? "opacity-100"
                : "scale-60 opacity-0 group-hover/sort:scale-100 group-hover/sort:opacity-50 group-focus-visible/sort:scale-100 group-focus-visible/sort:opacity-50",
              active && sort.direction === "desc" && "rotate-180"
            )}
          >
            <path d="M8 12.5v-9M4.5 7 8 3.5 11.5 7" />
          </svg>
        </button>
      ) : (
        <span className={face}>{column.header}</span>
      )}
    </th>
  )
}

/** A link, a button or a field in the row does its own thing. So does marking text. */
function meantForInner(event: React.MouseEvent<HTMLElement>) {
  const inner = (event.target as Element).closest(
    "a, button, input, select, textarea, label, [role=checkbox], [role=radio], [role=switch], [role=menuitem], [contenteditable]"
  )
  return (
    !event.currentTarget.contains(event.target as Node) ||
    (inner !== null && event.currentTarget.contains(inner)) ||
    Boolean(window.getSelection()?.toString())
  )
}

/** What the table does with its rows. With pages, it is done to all of them before they are sliced. */
function sortRows<Row>(
  rows: readonly Row[],
  columns: readonly TableColumn<Row>[],
  sort: TableSort | null,
  locale?: string
) {
  const by = columns.find((column) => column.id === sort?.column)?.sortBy
  if (!sort || typeof by !== "function") return rows
  const words = new Intl.Collator(locale ?? pageLanguage(), {
    numeric: true,
    sensitivity: "base",
  })
  const way = sort.direction === "asc" ? 1 : -1
  return rows
    .map((row) => ({ row, value: by(row) }))
    .sort(({ value: a }, { value: b }) => {
      // What is missing stays at the end, whichever way it is sorted
      if (a == null || b == null) return a == null ? (b == null ? 0 : 1) : -1
      if (typeof a === "string" && typeof b === "string") {
        return way * words.compare(a, b)
      }
      return way * (Number(a) - Number(b))
    })
    .map(({ row }) => row)
}

const rowsOf = (body: HTMLElement | null) => [
  ...(body?.querySelectorAll<HTMLElement>(":scope > [data-key]") ?? []),
]

/** Rows that are still there travel to their new places. New ones come in where they belong. */
function useTravel(
  body: React.RefObject<HTMLTableSectionElement | null>,
  keys: string[]
) {
  const places = React.useRef<Map<string, number> | null>(null)
  const order = keys.join("\n")

  React.useLayoutEffect(() => {
    const before = places.current
    const rows = rowsOf(body.current)
    const now = new Map(rows.map((row) => [row.dataset.key!, row.offsetTop]))
    places.current = now
    // The first rows are simply there, and more than anyone can follow are too
    if (!before || prefersReducedMotion() || rows.length > 120) return

    const ways = rows.map((row) => {
      const was = before.get(row.dataset.key!)
      return was === undefined ? null : was - row.offsetTop
    })
    /* Rows that lie over each other would be read as one. So of two that cross, the one with the longer
       way steps back while it passes. Rows that only make room for another do not cross */
    const steps = rows.map((row, at) =>
      rows.some((other, to) => {
        const [way, against] = [ways[at], ways[to]]
        if (way === null || against === null) return false
        const past = row.offsetTop + way < other.offsetTop + against !== at < to
        return at !== to && past && Math.abs(way) >= Math.abs(against)
      })
    )

    let fresh = 0
    rows.forEach((row, at) => {
      const key = row.dataset.key!
      const was = before.get(key)
      if (was === undefined) {
        const delay = Math.min(fresh++, 9) * 24
        row.animate(
          { opacity: [0, 1] },
          { duration: 220, delay, easing: "ease-out", fill: "backwards" }
        )
        springTo(row, { translate: ["0 -8px", "0 0"] }, { delay })
        return
      }
      // Wherever an unfinished way has left it
      const seen =
        was + (parseFloat(getComputedStyle(row).translate.split(" ")[1]) || 0)
      const way = seen - now.get(key)!
      if (Math.abs(way) < 1) return
      const speed = speedOf(...row.getAnimations())
      row.getAnimations().forEach((animation) => animation.cancel())
      springOn(springTo(row, { translate: [`0 ${way}px`, "0 0"] }), speed)
      if (steps[at]) {
        row.animate(
          { opacity: [1, 0.06, 0.06, 1], offset: [0, 0.09, 0.32, 1] },
          { duration: 520 }
        )
      }
    })
  }, [body, order])

  // Something above may have pushed the rows without changing their order
  React.useEffect(() => {
    const element = body.current
    if (!element) return
    const observer = new ResizeObserver(() => {
      places.current = new Map(
        rowsOf(element).map((row) => [row.dataset.key!, row.offsetTop])
      )
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [body])
}

/**
 * Columns stay where they are, whatever the next page brings. Each one keeps the share that the widest
 * thing it has held so far asks for. When one does need more, the headings slide to their new places.
 */
function useColumns<Row>(
  root: React.RefObject<HTMLDivElement | null>,
  columns: readonly TableColumn<Row>[],
  content: string
) {
  const known = React.useRef({
    ids: "",
    width: 0,
    widest: [] as number[],
    lefts: [] as number[],
  })
  const ids = columns.map((column) => column.id).join("\n")
  const fixed = columns.map((column) => column.width ?? "").join("\n")

  React.useLayoutEffect(() => {
    const table = root.current?.querySelector("table")
    if (!table) return
    const heads = [
      ...table.querySelectorAll<HTMLElement>("thead th[data-column]"),
    ]
    const own = fixed.split("\n")

    const lay = () => {
      const last = known.current
      if (last.ids !== ids)
        known.current = { ids, width: 0, widest: [], lefts: [] }
      const now = known.current
      if (content) {
        heads.forEach((head, at) => (head.style.width = own[at]))
        const room = table.offsetWidth
        const set = heads.map((head) => head.offsetWidth)
        table.style.width = "max-content"
        now.widest = heads.map((head, at) =>
          Math.max(head.offsetWidth, now.widest[at] ?? 0)
        )
        table.style.width = ""
        const free = heads.map((_, at) =>
          own[at] ? 0 : set[at] && now.widest[at]
        )
        const sum = free.reduce((all, one) => all + one, 0)
        const rest = set.reduce((all, one, at) => all + (own[at] ? 0 : one), 0)
        // Where there is not enough room for all, the browser knows best what can give way
        if (sum && sum <= rest) {
          heads.forEach((head, at) => {
            if (free[at])
              head.style.width = `${((free[at] / sum) * rest * 100) / room}%`
          })
        }
      }
      const lefts = heads.map((head) => head.offsetLeft)
      const moved = now.width === table.offsetWidth && !prefersReducedMotion()
      heads.forEach((head, at) => {
        const way = (now.lefts[at] ?? lefts[at]) - lefts[at]
        const words = head.firstElementChild
        if (moved && words && Math.abs(way) > 1) {
          springTo(words, { translate: [`${way}px 0`, "0 0"] })
        }
      })
      now.lefts = lefts
      now.width = table.offsetWidth
    }
    lay()
    const observer = new ResizeObserver(() => {
      if (known.current.width !== table.offsetWidth) lay()
    })
    observer.observe(table)
    return () => observer.disconnect()
  }, [root, ids, fixed, content])
}

/** One plate slides from row to row under the pointer, so that the eye keeps the line. */
function usePatch(
  body: React.RefObject<HTMLTableSectionElement | null>,
  keys: string[]
) {
  const patch = React.useRef<HTMLDivElement>(null)
  const order = keys.join("\n")

  React.useEffect(() => {
    const element = patch.current
    const rows = body.current
    if (!element || !rows) return
    const hide = () => {
      element.style.opacity = "0"
    }
    const over = (event: PointerEvent) => {
      if (event.pointerType === "touch") return
      const row = (event.target as Element).closest<HTMLElement>("[data-key]")
      if (!row || !rows.contains(row)) return
      const place = () => {
        element.style.translate = `0 ${row.offsetTop}px`
        element.style.height = `${row.offsetHeight}px`
      }
      // It slides from wherever it can still be seen. Out of sight, it moves first and then appears
      if (getComputedStyle(element).opacity === "0") {
        element.style.transition = "none"
        place()
        void element.offsetWidth
        element.style.transition = ""
      }
      place()
      element.style.opacity = "1"
    }
    rows.addEventListener("pointerover", over)
    rows.addEventListener("pointerleave", hide)
    return () => {
      // The rows are about to travel, and it belongs to none of them until the pointer moves again
      hide()
      rows.removeEventListener("pointerover", over)
      rows.removeEventListener("pointerleave", hide)
    }
  }, [body, order])

  return patch
}

/** What is missing to the height of a full page. Rows can be taller than usual, so the tallest page counts. */
function useRoom(
  body: React.RefObject<HTMLTableSectionElement | null>,
  minRows: number,
  count: number
) {
  const full = React.useRef(0)
  const [room, setRoom] = React.useState(0)

  React.useLayoutEffect(() => {
    const element = body.current
    if (!element || !minRows) return
    const measure = () => {
      const height = element.offsetHeight
      if (count >= minRows) full.current = height
      setRoom(Math.max((full.current || minRows * 48) - height, 0))
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [body, minRows, count])

  return minRows ? room : 0
}

/** Whether it goes on sideways. Then the keyboard has to be able to scroll it. */
function useSides(root: React.RefObject<HTMLDivElement | null>) {
  const [wide, setWide] = React.useState(false)

  React.useEffect(() => {
    const row = root.current?.querySelector<HTMLElement>(
      "[data-slot=table-scroll]"
    )
    if (!row) return
    const observer = new ResizeObserver(() => {
      fadeSides(row)
      setWide(row.scrollWidth > row.clientWidth + 1)
    })
    observer.observe(row)
    if (row.firstElementChild) observer.observe(row.firstElementChild)
    return () => observer.disconnect()
  }, [root])

  return wide
}

export { sortRows, Table, type TableColumn, type TableProps, type TableSort }
