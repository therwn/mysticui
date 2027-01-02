"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { plain } from "@/lib/mystic-words"
import { keepSpeed } from "@/lib/mystic-motion"
import { ChevronRightIcon, FileIcon } from "@/components/mystic/icons"
import { FolderMark } from "@/components/mystic/marks"
import { StatusIcon } from "@/components/mystic/status-icon"

type TreeItem = {
  /** Different from every other one in the whole tree, such as the path. */
  id: string
  label: string
  /** An icon instead of the folder or the file. */
  icon?: React.ReactNode
  /** Something short at the end of the row, such as a number or a Badge. Only to be read. */
  detail?: React.ReactNode
  /** What lies in it. Also when it is empty, it makes the item a folder. */
  children?: readonly TreeItem[]
  /** A folder whose children are not here yet. While it is open without them, it shows that they are on their way. */
  folder?: boolean
  disabled?: boolean
}

type TreeProps = Omit<
  React.ComponentProps<"div">,
  "value" | "defaultValue" | "onChange" | "children"
> & {
  items: readonly TreeItem[]
  /** What the tree holds, for screen readers. */
  label: string
  /** The id of the item that is chosen. */
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (id: string, item: TreeItem) => void
  /** The ids of the folders that are open. */
  open?: readonly string[]
  defaultOpen?: readonly string[]
  onOpenChange?: (ids: string[]) => void
  /** Folders can be chosen as well. Without it, a press on a folder only opens it. */
  chooseFolders?: boolean
}

type Row = {
  item: TreeItem
  level: number
  parent: string | null
  place: number
  count: number
  folder: boolean
  open: boolean
}

const isFolder = (item: TreeItem) => Boolean(item.children ?? item.folder)

/** Folders inside folders. A quiet line shows how far each of them goes. */
function Tree({
  items,
  label,
  value: ownValue,
  defaultValue = null,
  onValueChange,
  open: ownOpen,
  defaultOpen = [],
  onOpenChange,
  chooseFolders = false,
  className,
  onKeyDown,
  ...props
}: TreeProps) {
  React.useEffect(keepSpeed, [])
  const root = React.useRef<HTMLDivElement>(null)
  const typed = React.useRef({ text: "", time: 0 })
  const [innerValue, setInnerValue] = React.useState(defaultValue)
  const [innerOpen, setInnerOpen] = React.useState(defaultOpen)
  const [focused, setFocused] = React.useState<string | null>(null)
  const [near, setNear] = React.useState<string | null>(null)
  const value = ownValue === undefined ? innerValue : ownValue
  const open = ownOpen ?? innerOpen

  const { rows, parents } = React.useMemo(
    () => rowsOf(items, new Set(open)),
    [items, open]
  )
  const spots = new Map(rows.map((row, index) => [row.item.id, index]))
  const { leaving, moved } = useLeaving(rows)

  /** The item itself, or the closed folder it lies in. */
  const shown = (id: string | null) => {
    let at = id
    while (at !== null && !spots.has(at)) at = parents.get(at) ?? null
    return at
  }
  const seen = shown(value)
  const at =
    shown(focused) ??
    seen ??
    rows.find((row) => !row.item.disabled)?.item.id ??
    null

  // The folders on the way to what is chosen, from the outside in
  const way: string[] = []
  for (let id = seen; id !== null; id = parents.get(id) ?? null) way.unshift(id)

  function toggle(row: Row, next = !row.open) {
    if (!row.folder || row.open === next) return
    const ids = next
      ? [...open, row.item.id]
      : open.filter((id) => id !== row.item.id)
    setInnerOpen(ids)
    onOpenChange?.(ids)
  }

  function press(row: Row) {
    if (row.item.disabled) return
    if (!row.folder || chooseFolders) {
      setInnerValue(row.item.id)
      if (row.item.id !== value) onValueChange?.(row.item.id, row.item)
    }
    // A folder that is chosen for the first time opens, and does not close again at once
    if (row.folder && !(chooseFolders && row.open && row.item.id !== value))
      toggle(row)
  }

  function focusOn(id: string | null | undefined) {
    if (!id) return
    setFocused(id)
    const row = root.current?.querySelector<HTMLElement>(
      `[data-id="${CSS.escape(id)}"]:not([inert])`
    )
    row?.focus()
  }

  function go(event: React.KeyboardEvent, row: Row, index: number) {
    const { key, ctrlKey, metaKey, altKey } = event
    if (ctrlKey || metaKey || altKey) return
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
    const from = (start: number, by: number) => {
      let next = start
      while (rows[next]?.item.disabled) next += by
      return rows[next]?.item.id
    }
    const inward = key === (rtl ? "ArrowLeft" : "ArrowRight")
    const outward = key === (rtl ? "ArrowRight" : "ArrowLeft")

    if (key === "ArrowDown") focusOn(from(index + 1, 1))
    else if (key === "ArrowUp") focusOn(from(index - 1, -1))
    else if (key === "Home") focusOn(from(0, 1))
    else if (key === "End") focusOn(from(rows.length - 1, -1))
    else if (key === "Enter" || key === " ") press(row)
    else if (inward) {
      if (row.folder && !row.open) toggle(row, true)
      else if (row.open && rows[index + 1]?.parent === row.item.id)
        focusOn(from(index + 1, 1))
    } else if (outward) {
      if (row.open) toggle(row, false)
      else focusOn(row.parent)
    } else if (key === "*") {
      const beside = rows.filter(
        (one) => one.parent === row.parent && one.folder && !one.open
      )
      const ids = [...open, ...beside.map((one) => one.item.id)]
      if (beside.length) {
        setInnerOpen(ids)
        onOpenChange?.(ids)
      }
    } else if (key.length === 1) {
      // The first letters lead to the next row that begins with them
      const now = event.timeStamp
      const { text, time } = typed.current
      const goesOn = now - time < 700
      const word = goesOn ? text + plain(key) : plain(key)
      typed.current = { text: word, time: now }
      const order = [...rows.slice(index + 1), ...rows.slice(0, index + 1)]
      const found = (goesOn ? [row, ...order] : order).find(
        ({ item }) => !item.disabled && plain(item.label).startsWith(word)
      )
      focusOn(found?.item.id)
    } else return
    event.preventDefault()
  }

  const holder = way.at(-2)
  const top = (index: number) => `calc(var(--row) * ${index})`
  const nearAt = near !== null && near !== seen ? spots.get(near) : undefined

  return (
    <div
      ref={root}
      role="tree"
      aria-label={label}
      data-slot="tree"
      // Rows that come after the first ones come in with a motion
      data-moving={moved ? "" : undefined}
      className={cn(
        "relative text-start text-sm/5 text-mystic-ink [--row:calc(2.25rem+var(--mystic-step))] [--step-in:1.625rem] pointer-coarse:[--row:2.75rem]",
        moves,
        "transition-[height]",
        className
      )}
      style={{ height: top(rows.length) }}
      onPointerLeave={() => setNear(null)}
      {...props}
    >
      <Patch at={nearAt} className="duration-(--mystic-duration-fast)">
        <span className="absolute inset-0 rounded-(--mystic-radius-button) bg-(--mystic-picked)" />
      </Patch>
      <Patch
        at={seen === null ? undefined : spots.get(seen)}
        className="duration-(--mystic-duration)"
      >
        <span
          className={cn(
            "mystic-highlight absolute inset-0 rounded-(--mystic-radius-button) transition-opacity duration-250",
            // It lies in this folder, which is closed
            seen !== value && "opacity-50"
          )}
        />
      </Patch>

      {/* A quiet line below every open folder, as long as what lies in it. Where what is chosen lies, it says so */}
      {rows.map((row, index) => {
        const inside = row.open ? insideOf(rows, index) : 0
        return inside ? (
          <span
            key={row.item.id}
            aria-hidden="true"
            className={cn(
              line,
              "bg-(--mystic-guide) transition-[translate,height,opacity,background-color] starting:h-0! starting:opacity-0",
              row.item.id === holder && "bg-(--mystic-guide-picked)"
            )}
            style={{
              insetInlineStart: indent(row.level),
              translate: `0 ${top(index + 1)}`,
              height: `calc(var(--row) * ${inside} - .25rem)`,
            }}
          />
        ) : null
      })}
      {rows.map((row, index) => (
        <TreeRow
          key={row.item.id}
          row={row}
          index={index}
          chosen={row.item.id === value}
          onTheWay={way.includes(row.item.id)}
          choosable={!row.folder || chooseFolders}
          tabbable={row.item.id === at}
          onFocus={() => setFocused(row.item.id)}
          onPointerEnter={(event) => {
            if (event.pointerType !== "touch")
              setNear(row.item.disabled ? null : row.item.id)
          }}
          onClick={() => press(row)}
          onArrow={() => toggle(row)}
          onKeyDown={(event) => {
            onKeyDown?.(event as React.KeyboardEvent<HTMLDivElement>)
            if (!event.defaultPrevented) go(event, row, index)
          }}
        />
      ))}
      {leaving.map(({ row, index }) => (
        <TreeRow key={`${row.item.id} leaves`} row={row} index={index} leaves />
      ))}
    </div>
  )
}

const moves =
  "duration-(--mystic-duration) ease-mystic motion-reduce:transition-none"

const line = cn(
  "pointer-events-none absolute top-0.5 h-0 w-px rounded-full",
  moves
)

/** Below the middle of the arrow of a folder at this level. */
const indent = (level: number) =>
  `calc(var(--mystic-pad-small) + .5rem - .5px + var(--step-in) * ${level})`

function TreeRow({
  row,
  index,
  chosen = false,
  onTheWay = false,
  choosable = false,
  tabbable = false,
  leaves = false,
  onArrow,
  ...props
}: {
  row: Row
  index: number
  chosen?: boolean
  onTheWay?: boolean
  choosable?: boolean
  tabbable?: boolean
  /** On its way out. It is only still seen. */
  leaves?: boolean
  onArrow?: () => void
} & Pick<
  React.ComponentProps<"div">,
  "onFocus" | "onPointerEnter" | "onClick" | "onKeyDown"
>) {
  const { item, level, folder, open } = row
  const waits = folder && open && !item.children

  return (
    <div
      data-slot="tree-item"
      {...(leaves
        ? { "aria-hidden": true, inert: true }
        : {
            role: "treeitem",
            "data-id": item.id,
            "aria-level": level + 1,
            "aria-posinset": row.place,
            "aria-setsize": row.count,
            "aria-expanded": folder ? open : undefined,
            "aria-selected": choosable ? chosen : undefined,
            "aria-disabled": item.disabled || undefined,
            "aria-busy": waits || undefined,
            tabIndex: tabbable ? 0 : -1,
          })}
      data-icon-trigger=""
      className={cn(
        "absolute inset-x-0 top-0 flex h-(--row) cursor-pointer items-center rounded-(--mystic-radius-button) pe-(--mystic-pad-small) outline-0 -outline-offset-2 outline-(--mystic-ring) transition-[translate,opacity] select-none [-webkit-tap-highlight-color:transparent] focus-visible:outline-2",
        moves,
        item.disabled && "cursor-not-allowed text-mystic-mute opacity-50",
        leaves && "pointer-events-none"
      )}
      style={{
        translate: `0 calc(var(--row) * ${index})`,
        paddingInlineStart: `calc(var(--mystic-pad-small) + var(--step-in) * ${level})`,
      }}
      {...props}
    >
      <span
        className={cn(
          "flex min-w-0 flex-1 items-center",
          leaves
            ? "opacity-0 transition-opacity duration-140 ease-out starting:opacity-100 motion-reduce:transition-none"
            : "in-data-moving:starting:-translate-y-2 in-data-moving:starting:opacity-0 [transition:translate_var(--mystic-duration)_var(--mystic-ease),opacity_.2s_.13s_ease-out] motion-reduce:transition-none"
        )}
      >
        <span
          className="grid h-(--row) w-4 shrink-0 place-items-center"
          onClick={(event) => {
            if (!folder || item.disabled) return
            // Only opens it, also where a press on the row chooses
            event.stopPropagation()
            onArrow?.()
          }}
        >
          {folder ? (
            <ChevronRightIcon
              motion="static"
              className={cn(
                "size-4 text-mystic-mute transition-[rotate] [transition-duration:calc(var(--mystic-duration)*var(--mystic-icons,1))] ease-mystic motion-reduce:transition-none rtl:rotate-180",
                open && "rotate-90 rtl:rotate-90"
              )}
            />
          ) : null}
        </span>
        <span
          className={cn(
            "ms-1.5 grid size-4.5 shrink-0 place-items-center text-mystic-mute transition-colors duration-250",
            onTheWay && "text-mystic-ink"
          )}
        >
          {item.icon ?? (folder ? <FolderMark open={open} /> : <FileIcon />)}
        </span>
        <span
          className={cn(
            "ms-3 min-w-0 flex-1 truncate",
            chosen && "font-semibold"
          )}
        >
          {item.label}
        </span>
        {waits ? (
          <StatusIcon
            status="loading"
            className="ms-2 size-4 text-mystic-mute starting:opacity-0 transition-opacity delay-150 duration-200"
          />
        ) : item.detail ? (
          <span className="ms-2 shrink-0 text-[0.8125rem]/5 text-mystic-mute tabular-nums">
            {item.detail}
          </span>
        ) : null}
      </span>
    </div>
  )
}

/** A patch below a row. It slides on, and only appears where there was none. */
function Patch({
  at,
  className,
  children,
}: {
  at: number | undefined
  className: string
  children: React.ReactNode
}) {
  const [last, setLast] = React.useState(at)
  if (at !== undefined && last !== at) setLast(at)
  if (last === undefined) return null
  return (
    <span
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-x-0 top-0 h-(--row) transition-[translate,opacity] ease-mystic motion-reduce:transition-none starting:opacity-0",
        at === undefined && "opacity-0",
        className
      )}
      style={{ translate: `0 calc(var(--row) * ${at ?? last})` }}
    >
      {children}
    </span>
  )
}

/** Every row that can be seen, from top to bottom. */
function rowsOf(items: readonly TreeItem[], open: Set<string>) {
  const rows: Row[] = []
  const parents = new Map<string, string | null>()
  const walk = (
    items: readonly TreeItem[],
    level: number,
    parent: string | null,
    seen: boolean
  ) => {
    items.forEach((item, index) => {
      const folder = isFolder(item)
      const row = {
        item,
        level,
        parent,
        place: index + 1,
        count: items.length,
        folder,
        open: folder && open.has(item.id),
      }
      parents.set(item.id, parent)
      if (seen) rows.push(row)
      if (item.children)
        walk(item.children, level + 1, item.id, seen && row.open)
    })
  }
  walk(items, 0, null, true)
  return { rows, parents }
}

/** How many rows lie in the folder at this place, at any depth. */
function insideOf(rows: Row[], index: number) {
  let end = index + 1
  while (rows[end] && rows[end].level > rows[index].level) end++
  return end - index - 1
}

/** The rows of a folder that has just been closed stay for a moment, to fade where they were. */
function useLeaving(rows: Row[]) {
  const [state, setState] = React.useState({
    rows,
    moved: false,
    leaving: [] as { row: Row; index: number }[],
  })
  let now = state
  if (state.rows !== rows) {
    const here = new Set(rows.map(({ item }) => item.id))
    now = {
      rows,
      moved: true,
      leaving: state.rows.flatMap((row, index) =>
        here.has(row.item.id) ? [] : [{ row, index }]
      ),
    }
    setState(now)
  }
  const { leaving, moved } = now
  React.useEffect(() => {
    if (!leaving.length) return
    const timer = window.setTimeout(
      () => setState((last) => ({ ...last, leaving: [] })),
      180
    )
    return () => window.clearTimeout(timer)
  }, [leaving])
  return { leaving, moved }
}

export { Tree, type TreeItem, type TreeProps }
