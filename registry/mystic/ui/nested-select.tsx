"use client"

import * as React from "react"
import { Field } from "@base-ui/react/field"
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"

import { cn } from "@/lib/utils"
import { prefersReducedMotion, springTo } from "@/lib/mystic-motion"
import { scopeOf, type Scope } from "@/lib/mystic-scope"
import { plain } from "@/lib/mystic-words"
import {
  FieldControl,
  fieldLabel,
  FieldMessage,
  useFieldState,
  useFormReset,
  type FieldStatus,
} from "@/components/mystic/field"
import {
  FieldArrow,
  optionHint,
  optionList,
  optionRow,
  useFieldSheet,
  type Picked,
} from "@/components/mystic/field-sheet"
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/mystic/icons"
import { fadeEdges, Highlight, ScrollBar, Tick } from "@/components/mystic/list"
import { StatusIcon } from "@/components/mystic/status-icon"

type NestedOption = {
  value: string
  label: string
  /** A second, quieter line. */
  description?: React.ReactNode
  disabled?: boolean
  /** With these it opens them, and cannot be chosen itself. */
  options?: readonly NestedOption[]
}

type NestedSelectProps = {
  /** Rests inside the field and moves up when something is chosen. */
  label: React.ReactNode
  options: readonly NestedOption[]
  /** The values on the way there, from the first level down. Empty while nothing is chosen. */
  value?: readonly string[]
  defaultValue?: readonly string[]
  onValueChange?: (value: string[]) => void
  /** Before the name of the level that the first row goes back to. Only heard. */
  backLabel?: string
  /** One line under the field: help, or what the status means. Makes its own room. */
  message?: React.ReactNode
  status?: FieldStatus
  /** A form gets the last value of the way. */
  name?: string
  required?: boolean
  disabled?: boolean
  id?: string
  ref?: React.Ref<HTMLButtonElement>
  /** Applies to the whole field, for example its width. */
  className?: string
}

const nothing: readonly string[] = []

/** The options on a way. Shorter than the way when one of them is not there any more. */
function along(options: readonly NestedOption[], way: readonly string[]) {
  const found: NestedOption[] = []
  let level: readonly NestedOption[] | undefined = options
  for (const value of way) {
    const next: NestedOption | undefined = level?.find(
      (option) => option.value === value
    )
    if (!next) break
    found.push(next)
    level = next.options
  }
  return found
}

/** One choice opens the next, in the same list. */
function NestedSelect({
  label,
  options,
  value,
  defaultValue = nothing,
  onValueChange,
  backLabel = "Back to",
  message: ownMessage,
  status: ownStatus = "idle",
  name,
  required,
  disabled,
  id,
  ref,
  className,
}: NestedSelectProps) {
  const { status, message } = useFieldState(name, ownStatus, ownMessage)
  const root = React.useRef<HTMLDivElement>(null)
  const popup = React.useRef<HTMLDivElement>(null)
  const trigger = React.useRef<HTMLButtonElement>(null)
  React.useImperativeHandle(ref, () => trigger.current!)
  const actions = React.useRef<PopoverPrimitive.Root.Actions>(null)
  const picked = React.useRef<Picked | null>(null)
  const ids = React.useId()

  const [open, setOpen] = React.useState(false)
  const [scope, setScope] = React.useState<Scope>({})
  const [inner, setInner] = React.useState(defaultValue)
  useFormReset(root, () => setInner(defaultValue))
  const way = along(options, value ?? inner)
  // Half a way is no choice
  const chosen = way.length > 0 && !way[way.length - 1].options ? way : []
  const last = chosen[chosen.length - 1]
  const raised = open || chosen.length > 0

  // Where in it the list is, and the row that a key would take. -1 is the one that goes back
  const [place, setPlace] = React.useState<readonly NestedOption[]>([])
  const [row, setRow] = React.useState(-1)

  function show() {
    const parents = chosen.slice(0, -1)
    const level = parents.length
      ? parents[parents.length - 1].options!
      : options
    setPlace(parents)
    setRow(Math.max(level.indexOf(last), parents.length ? -1 : 0))
    setScope(scopeOf(root.current))
  }

  function choose(option: NestedOption) {
    const text = popup.current?.querySelector(
      `[data-value="${CSS.escape(option.value)}"] [data-text]`
    )
    picked.current = text
      ? { value: option.value, text, from: text.getBoundingClientRect() }
      : null
    const next = [...place, option].map(({ value }) => value)
    setInner(next)
    onValueChange?.(next)
    actions.current?.close()
  }

  const face = (
    <>
      <span
        id={`${ids}-value`}
        className={cn(
          "absolute top-[calc(1.375rem+var(--mystic-half))] end-[calc(2.625rem+var(--mystic-half))] start-(--mystic-pad) flex items-baseline text-start text-sm/5",
          status !== "idle" && "end-[calc(4.25rem+var(--mystic-half))]"
        )}
      >
        {/* Where it lies steps back, and gives way first */}
        {chosen.length > 1 ? (
          <span className="min-w-0 shrink-999 truncate text-mystic-mute">
            {chosen.slice(0, -1).map((option) => (
              <span key={option.value}>
                {option.label}
                <span aria-hidden="true" className="mx-1 opacity-60">
                  /
                </span>
                <span className="sr-only">, </span>
              </span>
            ))}
          </span>
        ) : null}
        <span
          data-slot="nested-select-value"
          className="block min-w-0 truncate"
        >
          {last?.label}
        </span>
      </span>
      {status === "idle" ? null : (
        <StatusIcon
          status={status}
          className="absolute top-[calc(0.9375rem+var(--mystic-half))] end-[calc(2.625rem+var(--mystic-half))] text-mystic-mute"
        />
      )}
      <FieldArrow open={open} />
    </>
  )
  const labelClass = cn(
    fieldLabel,
    "max-w-[calc(100%-3.75rem)]",
    status !== "idle" && "max-w-[calc(100%-5.25rem)]",
    raised && "-translate-y-2 scale-[.857]"
  )

  return (
    <Field.Root
      ref={root}
      data-slot="nested-select"
      disabled={disabled}
      invalid={status === "error"}
      className={cn("text-start", className)}
    >
      <PopoverPrimitive.Root
        actionsRef={actions}
        // Like Select: a click beside the list closes it and does nothing else
        modal
        open={open}
        onOpenChange={(next, details) => {
          if (next && (status === "loading" || !options.length))
            return details.cancel()
          if (next) show()
          // The sheet shrinks back into the field first
          else if (!prefersReducedMotion()) details.preventUnmountOnClose()
          setOpen(next)
        }}
      >
        <FieldControl
          data-slot="nested-select-control"
          status={status}
          disabled={disabled}
          className={cn(
            "data-covered:[transition:background-color_.28s_ease,box-shadow_.28s_ease] data-covered:**:transition-none",
            open && "opacity-0"
          )}
        >
          <PopoverPrimitive.Trigger
            ref={trigger}
            id={id}
            role="combobox"
            aria-haspopup="tree"
            aria-labelledby={`${ids}-label ${ids}-value`}
            aria-describedby={message ? `${ids}-message` : undefined}
            aria-invalid={status === "error" || undefined}
            aria-required={required || undefined}
            aria-busy={status === "loading" || undefined}
            disabled={disabled}
            className="absolute inset-0 size-full cursor-pointer rounded-[inherit] text-inherit outline-none disabled:cursor-not-allowed aria-busy:cursor-progress"
            onKeyDown={(event) => {
              if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return
              event.preventDefault()
              if (open || status === "loading" || !options.length) return
              show()
              setOpen(true)
            }}
          >
            {face}
          </PopoverPrimitive.Trigger>
          <span
            id={`${ids}-label`}
            className={cn(labelClass, disabled && "cursor-not-allowed")}
          >
            {label}
          </span>
          {/* What a form sends, and what the browser points at when something is missing */}
          {name || required ? (
            <input
              aria-hidden="true"
              tabIndex={-1}
              name={name}
              value={last?.value ?? ""}
              required={required}
              disabled={disabled}
              onChange={() => {}}
              onFocus={() => trigger.current?.focus()}
              className="pointer-events-none absolute inset-x-4 bottom-0 -z-1 h-px opacity-0"
            />
          ) : null}
        </FieldControl>

        <PopoverPrimitive.Portal className="absolute inset-x-0 top-0 z-50">
          <PopoverPrimitive.Positioner
            data-surface={scope.surface}
            data-density={scope.density}
            data-icons={scope.icons}
            // The sheet lies exactly over the field, whether it opens down or up
            sideOffset={({ anchor }) => -anchor.height}
            collisionPadding={8}
            className={cn("z-50 w-(--anchor-width) outline-none", scope.theme)}
          >
            <Sheet
              rootRef={root}
              popupRef={popup}
              actionsRef={actions}
              pickedRef={picked}
              open={open}
              value={last?.value}
              labelledBy={`${ids}-label`}
              levels={{
                options,
                place,
                row,
                chosen: last,
                backLabel,
                onRow: setRow,
                onPlace: (place, row) => {
                  setPlace(place)
                  setRow(row)
                },
                onChoose: choose,
              }}
            >
              <div
                data-slot="nested-select-face"
                data-status={status === "idle" ? undefined : status}
                className="group/field absolute inset-x-0 top-0 h-(--mystic-height-control) cursor-pointer group-data-[side=top]/popup:top-auto group-data-[side=top]/popup:bottom-0"
                onClick={() => actions.current?.close()}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    labelClass,
                    !chosen.length &&
                      "starting:translate-y-0 starting:scale-100"
                  )}
                >
                  {label}
                </span>
                <div aria-hidden="true">{face}</div>
              </div>
            </Sheet>
          </PopoverPrimitive.Positioner>
        </PopoverPrimitive.Portal>
      </PopoverPrimitive.Root>
      <div id={`${ids}-message`}>
        <FieldMessage status={status}>{message}</FieldMessage>
      </div>
    </Field.Root>
  )
}

type Levels = {
  options: readonly NestedOption[]
  place: readonly NestedOption[]
  row: number
  chosen: NestedOption | undefined
  backLabel: string
  onRow: (row: number) => void
  onPlace: (place: readonly NestedOption[], row: number) => void
  onChoose: (option: NestedOption) => void
}

function Sheet({
  rootRef,
  popupRef,
  actionsRef,
  pickedRef,
  open,
  value,
  labelledBy,
  levels,
  children,
}: {
  rootRef: React.RefObject<HTMLDivElement | null>
  popupRef: React.RefObject<HTMLDivElement | null>
  actionsRef: React.RefObject<PopoverPrimitive.Root.Actions | null>
  pickedRef: React.RefObject<Picked | null>
  open: boolean
  value: string | undefined
  labelledBy: string
  levels: Levels
  children: React.ReactNode
}) {
  const list = React.useRef<HTMLDivElement>(null)
  const left = React.useRef<HTMLDivElement>(null)
  const follow = useFieldSheet({
    slot: "nested-select",
    rootRef,
    popupRef,
    pickedRef,
    open,
    value,
    searches: true,
    onGone: () => actionsRef.current?.unmount(),
  })

  return (
    <PopoverPrimitive.Popup
      ref={popupRef}
      data-slot="nested-select-popup"
      aria-labelledby={labelledBy}
      // In a low window the page would scroll to where the sheet is before it has its height
      initialFocus={() => {
        list.current?.focus({ preventScroll: true })
        return false
      }}
      finalFocus={false}
      className="group/popup pointer-events-none relative flex flex-col outline-none data-open:*:pointer-events-auto data-[side=top]:justify-end"
    >
      <div
        data-slot="nested-select-sheet"
        data-from="field"
        className="mystic-sheet relative min-h-(--mystic-height-control) shrink-0 rounded-(--mystic-radius-control)"
      >
        {/* Cut straight, the rows stay clear of the corners */}
        <div className="relative h-full min-h-(--mystic-height-control) overflow-clip pt-(--mystic-height-control) group-data-[side=top]/popup:pt-0 group-data-[side=top]/popup:pb-(--mystic-height-control)">
          <Level
            {...levels}
            listRef={list}
            leftRef={left}
            follow={follow}
            labelledBy={labelledBy}
          />
          <ScrollBar />
          {/* The level that is on its way out */}
          <div
            ref={left}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-(--mystic-height-control) group-data-[side=top]/popup:top-0"
          />
        </div>
      </div>
      {children}
    </PopoverPrimitive.Popup>
  )
}

function Level({
  options,
  place,
  row,
  chosen,
  backLabel,
  onRow,
  onPlace,
  onChoose,
  listRef,
  leftRef,
  follow,
  labelledBy,
}: Levels & {
  listRef: React.RefObject<HTMLDivElement | null>
  leftRef: React.RefObject<HTMLDivElement | null>
  follow: () => void
  labelledBy: string
}) {
  const ids = React.useId()
  const parent = place[place.length - 1]
  const rows = parent?.options ?? options
  const first = parent ? -1 : 0
  const typed = React.useRef({ text: "", at: 0 })
  const before = React.useRef(place)

  const deeper = (option: NestedOption) => {
    keep()
    onPlace([...place, option], 0)
  }
  const back = () => {
    if (!parent) return
    keep()
    const above = place[place.length - 2]?.options ?? options
    onPlace(place.slice(0, -1), above.indexOf(parent))
  }
  const take = (index: number) => {
    if (index < 0) return back()
    const option = rows[index]
    if (!option || option.disabled) return
    if (option.options) deeper(option)
    else onChoose(option)
  }

  /** The rows as they stand, to be pushed out by the next ones. */
  function keep() {
    const list = listRef.current
    const out = leftRef.current
    if (!list || !out || prefersReducedMotion()) return
    out.getAnimations().forEach((animation) => animation.cancel())
    const copy = list.cloneNode(true) as HTMLElement
    copy.removeAttribute("id")
    copy.removeAttribute("role")
    copy.removeAttribute("tabindex")
    copy.removeAttribute("data-slot")
    copy.querySelectorAll("[id]").forEach((row) => row.removeAttribute("id"))
    copy.querySelectorAll("[data-slot]").forEach((row) => {
      if (row.getAttribute("data-slot") === "list-highlight") row.remove()
      else row.removeAttribute("data-slot")
    })
    out.replaceChildren(copy)
    copy.scrollTop = list.scrollTop
  }

  React.useLayoutEffect(() => {
    const list = listRef.current
    const out = leftRef.current
    const was = before.current
    before.current = place
    if (!list || was === place) return
    // It opens on the level of what is chosen, and nothing slides there
    const steps = place.length - was.length
    if (!steps) return
    const here = list.querySelector<HTMLElement>("[data-highlighted]")
    list.scrollTop = here
      ? here.offsetTop - (list.clientHeight - here.offsetHeight) / 2
      : 0
    fadeEdges(list)
    follow()
    if (!out?.firstChild) return
    const rtl = getComputedStyle(list).direction === "rtl" ? -1 : 1
    const way = Math.sign(steps) * rtl
    // A short way, so that no word is cut at the edge
    springTo(list, { translate: [`${way * 1.125}rem 0`, "0 0"] })
    list.animate(
      { opacity: [0, 1] },
      { duration: 200, delay: 70, easing: "ease", fill: "backwards" }
    )
    springTo(
      out.firstChild as HTMLElement,
      { translate: ["0 0", `${way * -1.125}rem 0`] },
      { fill: "both" }
    )
    const leave = out.animate(
      { opacity: [1, 0] },
      { duration: 130, easing: "ease", fill: "forwards" }
    )
    leave.onfinish = () => {
      out.replaceChildren()
      leave.cancel()
    }
  }, [place, listRef, leftRef, follow])

  // The keyboard brings its row into sight
  const byKeys = React.useRef(false)
  React.useEffect(() => {
    if (!byKeys.current) return
    byKeys.current = false
    listRef.current
      ?.querySelector("[data-highlighted]")
      ?.scrollIntoView({ block: "nearest" })
  }, [row, listRef])

  const move = (to: number, step: number) => {
    const count = rows.length
    let next = to
    // A row that cannot be chosen is passed over
    for (let tries = 0; tries <= count; tries++) {
      if (next > count - 1) next = first
      if (next < first) next = count - 1
      if (next < 0 || !rows[next].disabled) break
      next += step
    }
    byKeys.current = true
    onRow(next)
  }

  return (
    <div
      ref={listRef}
      data-slot="nested-select-list"
      role="tree"
      tabIndex={0}
      aria-labelledby={labelledBy}
      aria-activedescendant={`${ids}-${row}`}
      onScroll={(event) => fadeEdges(event.currentTarget)}
      className={cn(optionList, "min-h-0")}
      onKeyDown={(event) => {
        const { key } = event
        const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
        const into = rtl ? "ArrowLeft" : "ArrowRight"
        const out = rtl ? "ArrowRight" : "ArrowLeft"
        if (key === "ArrowDown") move(row + 1, 1)
        else if (key === "ArrowUp") move(row - 1, -1)
        else if (key === "Home") move(first, 1)
        else if (key === "End") move(rows.length - 1, -1)
        else if (key === "Enter" || key === " ") take(row)
        else if (key === into) {
          if (rows[row]?.options) take(row)
        } else if (key === out || key === "Backspace") back()
        else if (key === "Tab") {
          // The page behind is out of reach. Escape leaves
        } else if ([...key].length === 1 && !event.ctrlKey && !event.metaKey) {
          const now = event.timeStamp
          const { text, at } = typed.current
          const words = plain(now - at < 700 ? text + key : key)
          typed.current = { text: words, at: now }
          const found = rows.findIndex(
            (option) =>
              !option.disabled && plain(option.label).startsWith(words)
          )
          if (found >= 0) {
            byKeys.current = true
            onRow(found)
          }
        } else return
        event.preventDefault()
      }}
    >
      <Highlight item={`${place.length}/${row}`} />
      {parent ? (
        <div
          id={`${ids}--1`}
          role="treeitem"
          aria-level={place.length}
          aria-expanded="true"
          aria-selected="false"
          aria-label={`${backLabel} ${place[place.length - 2]?.label ?? ""}`.trim()}
          data-slot="nested-select-item"
          data-highlighted={row === -1 ? "" : undefined}
          onPointerMove={() => row !== -1 && onRow(-1)}
          onClick={back}
          className="group/item relative flex cursor-pointer items-center gap-2 rounded-(--mystic-radius-button) py-(--mystic-pad-row) ps-(--mystic-pad-row) pe-(--mystic-pad-small) text-sm/5 font-medium select-none pointer-coarse:min-h-11"
        >
          <ChevronLeftIcon className="shrink-0 text-mystic-mute rtl:-scale-x-100" />
          <span className="min-w-0 truncate">{parent.label}</span>
        </div>
      ) : null}
      {rows.map((option, index) => (
        <div
          key={option.value}
          id={`${ids}-${index}`}
          role="treeitem"
          aria-level={place.length + 1}
          aria-setsize={rows.length}
          aria-posinset={index + 1}
          aria-expanded={option.options ? false : undefined}
          aria-selected={option === chosen}
          aria-disabled={option.disabled || undefined}
          data-slot="nested-select-item"
          data-value={option.value}
          data-selected={option === chosen ? "" : undefined}
          data-disabled={option.disabled ? "" : undefined}
          data-highlighted={index === row ? "" : undefined}
          onPointerMove={() =>
            index !== row && !option.disabled && onRow(index)
          }
          onClick={() => take(index)}
          className={optionRow(option)}
        >
          <span data-text="" className="max-w-full justify-self-start truncate">
            {option.label}
          </span>
          {option.description ? (
            <span className={optionHint}>{option.description}</span>
          ) : null}
          {option.options ? (
            <ChevronRightIcon
              className={cn(
                "col-start-2 row-start-1 text-mystic-mute rtl:-scale-x-100",
                option.description && "row-span-2"
              )}
            />
          ) : (
            <Tick
              className={cn(
                "col-start-2 row-start-1",
                option.description && "row-span-2"
              )}
            />
          )}
        </div>
      ))}
    </div>
  )
}

export { NestedSelect, type NestedOption, type NestedSelectProps }
