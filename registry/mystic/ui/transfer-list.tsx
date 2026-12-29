"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { prefersReducedMotion, springOf, springTo } from "@/lib/mystic-motion"
import { useTyping } from "@/lib/mystic-typing"
import { plain, wordsOf } from "@/lib/mystic-words"
import { Button } from "@/components/mystic/button"
import { useFormReset } from "@/components/mystic/field"
import { MinusIcon, PlusIcon, SearchIcon } from "@/components/mystic/icons"
import { ScrollBar } from "@/components/mystic/list"
import { RollingNumber } from "@/components/mystic/rolling-number"

type TransferOption = {
  value: string
  label: string
  /** A second, quieter line. */
  description?: string
  /** Stands before the label, such as an Avatar of size "sm". */
  icon?: React.ReactNode
  /** Stays on its side. */
  disabled?: boolean
}

type TransferListProps = Omit<
  React.ComponentProps<"div">,
  "defaultValue" | "onChange" | "children"
> & {
  options: readonly TransferOption[]
  /** Those on the right, in the order they came there. */
  value?: readonly string[]
  defaultValue?: readonly string[]
  onValueChange?: (value: string[]) => void
  /** Over the left side: "All columns". */
  label: string
  /** Over the right side: "In the export". */
  chosenLabel: string
  /** A search over the left side, for more than about ten. This is its name. */
  searchLabel?: string
  addLabel?: string
  removeLabel?: string
  addAllLabel?: string
  removeAllLabel?: string
  /** In place of the rows, on the left when all of them are over, and on the right when none is. */
  empty?: React.ReactNode
  chosenEmpty?: React.ReactNode
  foundNothing?: React.ReactNode
  /** Rows that are seen at once. */
  rows?: number
  /** Sends every chosen value under this name. */
  name?: string
  disabled?: boolean
}

type Seen = Map<string, { side: string; rect: DOMRect }>
const none: readonly string[] = []

/** Two lists side by side. What is pressed flies over to the other one. */
function TransferList({
  options,
  value,
  defaultValue = none,
  onValueChange,
  label,
  chosenLabel,
  searchLabel,
  addLabel = "Add",
  removeLabel = "Remove",
  addAllLabel = "Add all",
  removeAllLabel = "Remove all",
  empty = "Everything is chosen",
  chosenEmpty = "Nothing chosen yet",
  foundNothing = "Nothing found",
  rows = 6,
  name,
  disabled,
  className,
  ref,
  ...props
}: TransferListProps) {
  const root = React.useRef<HTMLDivElement>(null)
  React.useImperativeHandle(ref, () => root.current!)
  useTyping(root)
  const sky = React.useRef<HTMLDivElement>(null)
  const seen = React.useRef<Seen>(null)
  const next = React.useRef<{ side: string; index: number } | null>(null)
  const [inner, setInner] = React.useState(defaultValue)
  const [query, setQuery] = React.useState("")
  const [said, setSaid] = React.useState("")
  const current = value ?? inner
  useFormReset(root, () => setInner(defaultValue))

  const chosen = current.flatMap(
    (value) => options.find((option) => option.value === value) ?? []
  )
  const left = options.filter((option) => !current.includes(option.value))
  const words = wordsOf(query)
  const found = left.filter((option) => {
    const text = plain(`${option.label} ${option.description ?? ""}`)
    return words.every((word) => text.includes(word))
  })

  const rowsOf = () => [
    ...(root.current?.querySelectorAll<HTMLElement>(
      "[data-slot=transfer-row]"
    ) ?? []),
  ]

  /** Where everything stands before it moves. Only what can be seen flies. */
  function look() {
    seen.current = new Map(
      rowsOf().map((row) => [
        row.dataset.value!,
        { side: row.dataset.side!, rect: row.getBoundingClientRect() },
      ])
    )
  }

  function change(values: string[], words: string) {
    look()
    setSaid(words)
    setInner(values)
    onValueChange?.(values)
  }

  React.useLayoutEffect(() => {
    const before = seen.current
    const air = sky.current
    const box = root.current
    seen.current = null
    // The keyboard stays on its side, on the row that has moved up
    const goal = next.current
    next.current = null
    const all = rowsOf()
    if (goal) {
      const beside = all.filter((row) => row.dataset.side === goal.side)
      const row = beside[Math.min(goal.index, beside.length - 1)]
      const to =
        row ??
        box?.querySelector<HTMLElement>(
          `[data-slot=transfer-side][data-side=${goal.side}] [data-slot=transfer-rows]`
        )
      to?.focus({ preventScroll: true })
      row?.scrollIntoView({ block: "nearest" })
    }
    if (!before || !air || !box || prefersReducedMotion()) return

    const spring = springOf(box)
    const frame = box.getBoundingClientRect()
    // Everything is read before the first of them moves
    const now = all.map((row) => {
      const list = row.parentElement!.getBoundingClientRect()
      return { row, list, rect: row.getBoundingClientRect() }
    })
    let flights = 0
    for (const { row, list, rect } of now) {
      const was = before.get(row.dataset.value!)
      if (!was) continue
      if (was.side === row.dataset.side) {
        const y = was.rect.top - rect.top
        if (Math.abs(y) > 0.5)
          springTo(row, { translate: [`0 ${y}px`, "0 0"] }, undefined, spring)
        continue
      }
      // With "all" the first dozen fly. More would only be in each other's way
      if (flights >= 12) {
        row.animate(
          { opacity: [0, 1] },
          { duration: 220, delay: 180, fill: "backwards" }
        )
        continue
      }
      // A row that arrives below the end of its list flies to that end
      const top = Math.min(Math.max(rect.top, list.top), list.bottom)
      const ghost = row.cloneNode(true) as HTMLElement
      ghost.removeAttribute("data-slot")
      ghost.style.cssText = `position:absolute;top:0;left:0;list-style:none;width:${rect.width}px;height:${rect.height}px;pointer-events:none`
      ghost.setAttribute("data-flying", "")
      air.append(ghost)
      const delay = flights * 26
      const flight = ghost.animate(
        {
          translate: [
            `${was.rect.left - frame.left}px ${was.rect.top - frame.top}px`,
            `${rect.left - frame.left}px ${top - frame.top}px`,
          ],
          width: [`${was.rect.width}px`, `${rect.width}px`],
        },
        { ...spring, delay, fill: "both" }
      )
      row.style.visibility = "hidden"
      const land = () => {
        row.style.visibility = ""
        // The plate it flew on melts into the list
        const melt = ghost.animate({ opacity: [1, 0] }, 180)
        const gone = () => ghost.remove()
        melt.finished.then(gone, gone)
      }
      flight.finished.then(land, land)
      flights++
    }
  }, [current])

  function move(option: TransferOption, side: "left" | "right", index: number) {
    next.current = { side, index }
    if (side === "left")
      change([...current, option.value], `${option.label}: ${chosenLabel}`)
    else
      change(
        current.filter((value) => value !== option.value),
        `${option.label}: ${label}`
      )
  }

  const free = found.filter((option) => !option.disabled)
  const leaving = chosen.filter((option) => !option.disabled)

  return (
    <div
      ref={root}
      data-slot="transfer-list"
      className={cn(
        "@container relative w-full text-start",
        options.some((option) => option.description)
          ? "[--row:calc(3rem+var(--mystic-step))]"
          : "[--row:calc(1.25rem+2*var(--mystic-pad-row))] pointer-coarse:[--row:2.75rem]",
        className
      )}
      {...props}
    >
      <div className="grid gap-(--mystic-gap) @md:grid-cols-2">
        <div
          data-slot="transfer-side"
          data-side="left"
          className="mystic-well flex min-w-0 flex-col rounded-(--mystic-radius-control)"
        >
          <Head
            title={label}
            count={left.length}
            action={addAllLabel}
            disabled={disabled || !free.length}
            onAll={() =>
              change(
                [...current, ...free.map(({ value }) => value)],
                `${chosenLabel}: ${current.length + free.length}`
              )
            }
          />
          {searchLabel ? (
            <div className="relative mx-1 mt-1 h-(--mystic-height-small) pointer-coarse:mt-0 pointer-coarse:h-11">
              <SearchIcon className="pointer-events-none absolute start-[calc(var(--mystic-pad-small)-1px)] top-1/2 -translate-y-1/2 text-mystic-mute" />
              <input
                type="search"
                aria-label={searchLabel}
                placeholder={searchLabel}
                value={query}
                disabled={disabled}
                onChange={(event) => {
                  look()
                  setQuery(event.target.value)
                }}
                className="absolute inset-0 size-full appearance-none rounded-(--mystic-radius-button) bg-transparent ps-[calc(2.625rem+var(--mystic-half))] pe-(--mystic-pad-small) text-sm/5 caret-mystic-ink outline-0 -outline-offset-2 outline-(--mystic-ring) placeholder:text-mystic-mute focus-visible:outline-2 pointer-coarse:text-base/5 [font-kerning:none] [font-variant-ligatures:none] [&::-webkit-search-cancel-button]:hidden"
              />
            </div>
          ) : null}
          <Rows
            side="left"
            label={label}
            action={addLabel}
            options={found}
            rows={rows}
            disabled={disabled}
            onMove={(option, index) => move(option, "left", index)}
          >
            {words.length ? foundNothing : empty}
          </Rows>
        </div>
        <div
          data-slot="transfer-side"
          data-side="right"
          className="mystic-well flex min-w-0 flex-col rounded-(--mystic-radius-control)"
        >
          <Head
            title={chosenLabel}
            count={chosen.length}
            action={removeAllLabel}
            disabled={disabled || !leaving.length}
            onAll={() =>
              change(
                chosen
                  .filter((option) => option.disabled)
                  .map(({ value }) => value),
                `${label}: ${options.length}`
              )
            }
          />
          <Rows
            side="right"
            label={chosenLabel}
            action={removeLabel}
            options={chosen}
            rows={rows}
            disabled={disabled}
            onMove={(option, index) => move(option, "right", index)}
          >
            {chosenEmpty}
          </Rows>
        </div>
      </div>
      {/* What is on its way lies over both lists, and is cut by neither */}
      <div
        ref={sky}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
      />
      <span role="status" className="sr-only">
        {said}
      </span>
      {name
        ? chosen.map((option) => (
            <input
              key={option.value}
              type="hidden"
              name={name}
              value={option.value}
            />
          ))
        : null}
    </div>
  )
}

function Head({
  title,
  count,
  action,
  disabled,
  onAll,
}: {
  title: string
  count: number
  action: string
  disabled?: boolean
  onAll: () => void
}) {
  return (
    <div className="flex min-h-(--mystic-height-button) items-center justify-between gap-2 ps-(--mystic-pad) pe-2 pt-2 pointer-coarse:pb-2">
      <span className="flex min-w-0 items-baseline gap-2 text-sm/5">
        <span className="truncate font-medium">{title}</span>
        <span className="text-[0.8125rem]/5 text-mystic-mute">
          <RollingNumber value={count}>{String(count)}</RollingNumber>
        </span>
      </span>
      <Button size="sm" variant="ghost" disabled={disabled} onClick={onAll}>
        {action}
      </Button>
    </div>
  )
}

function Rows({
  side,
  label,
  action,
  options,
  rows,
  disabled,
  onMove,
  children,
}: {
  side: "left" | "right"
  label: string
  action: string
  options: readonly TransferOption[]
  rows: number
  disabled?: boolean
  onMove: (option: TransferOption, index: number) => void
  /** What it says without rows. */
  children: React.ReactNode
}) {
  return (
    <div
      className="relative flex-1"
      style={{ minHeight: `calc(${rows} * var(--row) + .5rem)` }}
    >
      <ul
        data-slot="transfer-rows"
        aria-label={label}
        tabIndex={-1}
        className="absolute inset-0 overflow-y-auto overscroll-contain p-1 outline-none data-bar:pe-3 [mask-image:linear-gradient(transparent,#000_var(--above,0px),#000_calc(100%-var(--below,0px)),transparent)] [scrollbar-width:none]"
      >
        {options.map((option, index) => (
          <li
            key={option.value}
            data-slot="transfer-row"
            data-side={side}
            data-value={option.value}
            tabIndex={-1}
            className="group/row relative rounded-(--mystic-radius-button) outline-none data-flying:mystic-sheet"
            // The focus belongs to the button in it
            onFocus={(event) => {
              if (event.target === event.currentTarget)
                event.currentTarget.querySelector("button")?.focus()
            }}
          >
            <button
              type="button"
              disabled={disabled || option.disabled}
              aria-label={`${action} ${option.label}`}
              onClick={() => onMove(option, index)}
              className="flex h-(--row) w-full cursor-pointer items-center gap-3 rounded-[inherit] px-(--mystic-pad-small) text-start text-sm/5 outline-0 -outline-offset-2 outline-(--mystic-ring) transition-colors duration-200 select-none hover:bg-(--mystic-ghost-hover) focus-visible:outline-2 disabled:cursor-not-allowed disabled:opacity-42 disabled:hover:bg-transparent"
            >
              {option.icon}
              <span className="min-w-0 flex-1">
                <span className="block truncate">{option.label}</span>
                {option.description ? (
                  <span className="block truncate text-[0.8125rem]/5 text-mystic-mute">
                    {option.description}
                  </span>
                ) : null}
              </span>
              <span className="text-mystic-mute opacity-55 transition-opacity duration-200 group-focus-within/row:opacity-100 group-hover/row:opacity-100">
                {side === "left" ? <PlusIcon /> : <MinusIcon />}
              </span>
            </button>
          </li>
        ))}
      </ul>
      {options.length ? null : (
        <p className="mystic-swap-in pointer-events-none absolute inset-0 grid place-items-center px-(--mystic-pad) text-center text-sm/5 text-mystic-mute">
          {children}
        </p>
      )}
      <ScrollBar />
    </div>
  )
}

export { TransferList, type TransferListProps, type TransferOption }
