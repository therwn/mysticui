"use client"

import * as React from "react"
import { flushSync } from "react-dom"
import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox"
import { Field } from "@base-ui/react/field"

import { cn } from "@/lib/utils"
import { prefersReducedMotion, springTo } from "@/lib/mystic-motion"
import { scopeOf, type Scope } from "@/lib/mystic-scope"
import { useTyping } from "@/lib/mystic-typing"
import { plain, wordsOf } from "@/lib/mystic-words"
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
  type FieldOption,
  type Picked,
} from "@/components/mystic/field-sheet"
import { CloseIcon } from "@/components/mystic/icons"
import { fadeEdges, Highlight, ScrollBar, Tick } from "@/components/mystic/list"
import { StatusIcon } from "@/components/mystic/status-icon"

type ComboboxStatus = FieldStatus

type ComboboxOption<Value extends string = string> = FieldOption<Value> & {
  /** Other words that find it, such as a short name. Not shown. */
  keywords?: string
  /** Stands before the label, in the row and in the closed field. Up to 20px wide. */
  icon?: React.ReactNode
}

type SharedProps<Value extends string> = Omit<
  React.ComponentProps<"button">,
  "value" | "defaultValue" | "onChange" | "children" | "className" | "type"
> & {
  /** Rests inside the field and moves up when something is chosen. */
  label: React.ReactNode
  options: readonly ComboboxOption<Value>[]
  /** Makes the rows for what was typed. Without it, those that contain the words stay. Keep it stable. */
  find?: (words: string) => readonly ComboboxOption<Value>[]
  /** The value whose row comes first into sight while nothing is chosen. */
  startAt?: NoInfer<Value>
  /** A mark at the end of the field, in place of the arrow. */
  mark?: React.ReactNode
  /** What to type, shown in the open field while it is empty. */
  placeholder?: string
  /** Shown in place of the rows when nothing matches. */
  empty?: React.ReactNode
  /** Adds a button that empties the field. This is its name, such as "Clear city". */
  clearLabel?: string
  /** One line under the field: help, or what the status means. Makes its own room. */
  message?: React.ReactNode
  /** While loading, the list does not open. */
  status?: ComboboxStatus
  required?: boolean
  /** Applies to the whole field, for example its width. */
  className?: string
}

type ComboboxProps<Value extends string> = SharedProps<Value> &
  (
    | {
        multiple?: false
        /** null or an empty string means nothing is chosen. */
        value?: Value | "" | null
        defaultValue?: Value | "" | null
        /** null when it was cleared, which only happens with clearLabel. */
        onValueChange?: (value: Value | null) => void
      }
    | {
        /** Any number of them. The list stays open while they are ticked. */
        multiple: true
        value?: readonly Value[]
        defaultValue?: readonly Value[]
        /** All that are chosen now, in the order they were. */
        onValueChange?: (value: Value[]) => void
      }
  )

function Combobox<Value extends string>({
  label,
  options,
  find,
  startAt,
  mark,
  multiple,
  value,
  defaultValue,
  onValueChange,
  placeholder,
  empty = "Nothing found",
  clearLabel,
  message: ownMessage,
  status: ownStatus = "idle",
  name,
  required,
  disabled,
  className,
  ref,
  onBlur,
  onKeyDown,
  ...props
}: ComboboxProps<Value>) {
  const { status, message } = useFieldState(name, ownStatus, ownMessage)
  const root = React.useRef<HTMLDivElement>(null)
  const popup = React.useRef<HTMLDivElement>(null)
  const trigger = React.useRef<HTMLButtonElement>(null)
  React.useImperativeHandle(ref, () => trigger.current!)
  const search = React.useRef<HTMLInputElement>(null)
  useTyping(search)
  const actions = React.useRef<ComboboxPrimitive.Root.Actions>(null)
  const picked = React.useRef<Picked | null>(null)
  const labelId = React.useId()

  const [open, setOpen] = React.useState(false)
  const [scope, setScope] = React.useState<Scope>({})
  const [query, setQuery] = React.useState("")
  const [highlighted, setHighlighted] = React.useState<string>()
  const [inner, setInner] = React.useState<
    Value | "" | null | readonly Value[]
  >(defaultValue ?? null)
  // How far the search has to stay clear of what is chosen
  const [taken, setTaken] = React.useState(0)
  useFormReset(root, () => setInner(defaultValue ?? null))

  const items = React.useMemo(
    () =>
      ComboboxPrimitive.createItems(find && query ? find(query) : options, {
        getValue: (option) => option.value as string,
        getLabel: (option) => option.label,
      }),
    [options, find, query]
  )
  const current = value === undefined ? inner : value
  const chosen = React.useMemo(
    () =>
      (Array.isArray(current) ? (current as Value[]) : [current]).flatMap(
        (value) => options.find((option) => option.value === value) ?? []
      ),
    [current, options]
  )
  const selected = multiple ? undefined : chosen[0]
  const raised = open || chosen.length > 0
  const canClear =
    clearLabel && chosen.length > 0 && !disabled && status !== "loading"
  const clearable = canClear && !open

  function change(next: Value | null | Value[]) {
    setInner(next)
    // Which of the two it takes is decided by `multiple`, and so is what is given
    ;(onValueChange as ((value: typeof next) => void) | undefined)?.(next)
  }

  function clear() {
    change(multiple ? [] : null)
  }

  function pick(next: Value) {
    if (status === "loading") return
    const text = [
      ...(popup.current?.querySelectorAll<HTMLElement>(
        "[data-slot=combobox-item]"
      ) ?? []),
    ]
      .find((row) => row.dataset.value === next)
      ?.querySelector("[data-slot=combobox-item-text]")
    picked.current = text
      ? { value: next, text, from: text.getBoundingClientRect() }
      : null
    change(next)
  }

  // Several keep their places when it opens, so there the room of the cross stays free
  const roomToClear = multiple ? canClear : clearable

  /** Whatever the field has to say, whether it is closed or lies at the top of the sheet. */
  const face = (
    <>
      <span
        data-slot="combobox-value"
        className={cn(
          "absolute top-[calc(1.375rem+var(--mystic-half))] end-[calc(2.625rem+var(--mystic-half))] start-(--mystic-pad) truncate text-start text-sm/5 transition-colors duration-200",
          // The label has to be out of the way first
          !chosen.length && "transition-opacity delay-120 starting:opacity-0",
          (status !== "idle" || roomToClear) &&
            "end-[calc(4.25rem+var(--mystic-half))]",
          status !== "idle" &&
            roomToClear &&
            "end-[calc(5.875rem+var(--mystic-half))]",
          open && !multiple && "text-mystic-mute",
          // What stands before the words keeps its place, and so do they
          open &&
            query &&
            (!multiple || !chosen.length) &&
            (selected?.icon ? "text-transparent" : "invisible")
        )}
      >
        {multiple && chosen.length ? (
          <Chosen options={chosen} onTaken={setTaken} />
        ) : (
          <WithIcon icon={selected?.icon}>
            {selected?.label ?? (open ? placeholder : null)}
          </WithIcon>
        )}
      </span>
      {status === "idle" ? null : (
        <StatusIcon
          status={status}
          className="absolute top-[calc(0.9375rem+var(--mystic-half))] end-[calc(2.625rem+var(--mystic-half))] text-mystic-mute"
        />
      )}
    </>
  )
  const end = mark ? (
    <span className="pointer-events-none absolute end-(--mystic-pad) top-[calc(0.9375rem+var(--mystic-half))] text-mystic-mute">
      {mark}
    </span>
  ) : (
    <FieldArrow open={open} />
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
      data-slot="combobox"
      disabled={disabled}
      invalid={status === "error"}
      className={cn("text-start", className)}
    >
      <ComboboxPrimitive.Root
        actionsRef={actions}
        name={name}
        required={required}
        disabled={disabled}
        items={items}
        filter={find ? null : matches}
        autoHighlight
        // Like Select: a click beside the list closes the list and does nothing else
        modal
        multiple={multiple === true}
        value={
          multiple
            ? chosen.map((option) => option.value as string)
            : (selected?.value ?? null)
        }
        onValueChange={(next: string | string[] | null) => {
          if (Array.isArray(next)) {
            if (status === "loading") return
            change(next as Value[])
            // The next word takes the place of this one
            search.current?.select()
          } else if (next !== null) pick(next as Value)
        }}
        inputValue={query}
        onInputValueChange={setQuery}
        open={open}
        onOpenChange={(next, details) => {
          if (next && (status === "loading" || options.length === 0)) {
            details.cancel()
            return
          }
          if (next) setScope(scopeOf(root.current))
          // The sheet shrinks back into the field first, see GrowingPopup
          else if (!prefersReducedMotion()) details.preventUnmountOnClose()
          setOpen(next)
        }}
        onItemHighlighted={(item) => setHighlighted(item)}
      >
        <FieldControl
          data-slot="combobox-control"
          status={status}
          disabled={disabled}
          // The open sheet lies over it, and nothing should show around its edge
          className={cn(
            // Below the sheet nobody sees the label and the arrow move, but Chrome drops frames for them
            "data-covered:[transition:background-color_.28s_ease,box-shadow_.28s_ease] data-covered:**:transition-none",
            open && "opacity-0"
          )}
        >
          <ComboboxPrimitive.Trigger
            ref={trigger}
            aria-busy={status === "loading" || undefined}
            className="absolute inset-0 size-full cursor-pointer rounded-[inherit] text-inherit outline-none disabled:cursor-not-allowed aria-busy:cursor-progress"
            onBlur={(event) => {
              // Moving into the list is not leaving the field
              if (!popup.current?.contains(event.relatedTarget)) onBlur?.(event)
            }}
            onKeyDown={(event) => {
              onKeyDown?.(event)
              const { key, ctrlKey, metaKey, altKey } = event
              const typed = [...key].length === 1 && key !== " "
              if (open || !typed || ctrlKey || metaKey || altKey) return
              // Typing on the closed field opens it, and the letter lands in the search
              event.preventBaseUIHandler()
              if (status === "loading" || options.length === 0) return
              flushSync(() => {
                setScope(scopeOf(root.current))
                setOpen(true)
              })
              search.current?.focus({ preventScroll: true })
            }}
            {...props}
          >
            {face}
            {end}
          </ComboboxPrimitive.Trigger>
          {clearable ? (
            <button
              type="button"
              aria-label={clearLabel}
              data-inner=""
              className="absolute top-2 end-8.5 grid size-(--mystic-height-small) cursor-pointer place-items-center rounded-lg text-mystic-mute outline-0 outline-(--mystic-ring) transition-colors duration-200 hover:text-mystic-ink focus-visible:outline-2 pointer-coarse:after:absolute pointer-coarse:after:-inset-y-1.5 pointer-coarse:after:-start-3 pointer-coarse:after:end-0 starting:opacity-0"
              onClick={() => {
                clear()
                trigger.current?.focus({ preventScroll: true })
              }}
            >
              <CloseIcon className="size-4" />
            </button>
          ) : null}
          <ComboboxPrimitive.Label className={labelClass}>
            <span id={labelId}>{label}</span>
          </ComboboxPrimitive.Label>
        </FieldControl>

        {/* Above a dialog too, so that a click beside the list closes only the list. It starts at the
            top of the page: from anywhere else, the focus would scroll the page before it is placed */}
        <ComboboxPrimitive.Portal className="absolute inset-x-0 top-0 z-50">
          <ComboboxPrimitive.Positioner
            data-surface={scope.surface}
            data-density={scope.density}
            data-icons={scope.icons}
            // The sheet lies exactly over the field, whether it opens down or up
            sideOffset={({ anchor }) => -anchor.height}
            collisionPadding={8}
            className={cn("z-50 w-(--anchor-width) outline-none", scope.theme)}
          >
            <GrowingPopup
              rootRef={root}
              popupRef={popup}
              actionsRef={actions}
              pickedRef={picked}
              open={open}
              value={selected?.value}
              labelledBy={labelId}
            >
              <div
                data-slot="combobox-sheet"
                data-from="field"
                className="mystic-sheet relative min-h-(--mystic-height-control) shrink-0 rounded-(--mystic-radius-control)"
              >
                {/* Cut straight, the rows stay clear of the corners. A list that fades in a rounded cut makes Chrome drop frames */}
                <div className="relative h-full min-h-(--mystic-height-control) overflow-clip pt-(--mystic-height-control) group-data-[side=top]/popup:pt-0 group-data-[side=top]/popup:pb-(--mystic-height-control)">
                  <ComboboxPrimitive.Empty className="text-sm/5 text-mystic-mute">
                    <p className="px-(--mystic-pad) pt-(--mystic-pad-row) pb-(--mystic-pad-small) text-pretty group-data-[side=top]/popup:pt-(--mystic-pad-small) group-data-[side=top]/popup:pb-(--mystic-pad-row)">
                      {empty}
                    </p>
                  </ComboboxPrimitive.Empty>
                  <ComboboxPrimitive.List
                    data-slot="combobox-list"
                    aria-labelledby={labelId}
                    aria-multiselectable={multiple || undefined}
                    onScroll={(event) => fadeEdges(event.currentTarget)}
                    className={cn(optionList, "data-empty:p-0")}
                  >
                    {/* The rows move under it while the words change, so the words count too */}
                    <Highlight item={`${highlighted}/${query}`} />
                    <Rows startAt={selected ? undefined : startAt} />
                  </ComboboxPrimitive.List>
                  <ScrollBar />
                </div>
              </div>
              <div
                data-slot="combobox-face"
                data-status={status === "idle" ? undefined : status}
                className="group/field absolute inset-x-0 top-0 h-(--mystic-height-control) group-data-[side=top]/popup:top-auto group-data-[side=top]/popup:bottom-0"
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
                <div aria-hidden="true" className="pointer-events-none">
                  {face}
                </div>
                <ComboboxPrimitive.Input
                  ref={search}
                  aria-labelledby={labelId}
                  autoComplete="off"
                  spellCheck={false}
                  // On touch the text is 16px, or iOS zooms the page in
                  className={cn(
                    "absolute inset-0 size-full rounded-[inherit] bg-transparent selection:bg-mystic-ink/15 pt-[calc(1.375rem+var(--mystic-half))] pe-[calc(2.625rem+var(--mystic-half))] pb-[calc(0.375rem+var(--mystic-half))] ps-(--mystic-pad) text-sm/5 text-inherit caret-mystic-ink outline-none pointer-coarse:text-base/5 [font-kerning:none] [font-variant-ligatures:none]",
                    status !== "idle" &&
                      "pe-[calc(4.25rem+var(--mystic-half))]",
                    !open && "opacity-0"
                  )}
                  style={
                    multiple && chosen.length
                      ? { paddingInlineStart: `${taken + 22}px` }
                      : selected?.icon
                        ? {
                            paddingInlineStart:
                              "calc(var(--mystic-pad) + 2rem)",
                          }
                        : undefined
                  }
                  onKeyDown={(event) => {
                    if (
                      multiple &&
                      event.key === "Backspace" &&
                      !query &&
                      chosen.length &&
                      status !== "loading"
                    ) {
                      change(chosen.slice(0, -1).map((option) => option.value))
                    }
                    if (event.key !== "Tab") return
                    // Tab takes the highlighted row along to the next field, like a native select.
                    // Several are ticked one by one, and there it only goes on
                    const row = options.find((it) => it.value === highlighted)
                    if (!multiple && row && row !== selected && !row.disabled)
                      pick(row.value)
                    actions.current?.close()
                  }}
                />
                {/* The keyboard closes with Escape. This is where the pointer looks for it */}
                <span
                  aria-hidden="true"
                  className="absolute top-0 end-0 h-(--mystic-height-control) w-(--mystic-height-control) cursor-pointer"
                  onPointerDown={(event) => event.preventDefault()}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => actions.current?.close()}
                >
                  {end}
                </span>
              </div>
            </GrowingPopup>
          </ComboboxPrimitive.Positioner>
        </ComboboxPrimitive.Portal>
      </ComboboxPrimitive.Root>
      <FieldMessage status={status}>{message}</FieldMessage>
    </Field.Root>
  )
}

/**
 * What is chosen, on one line. What has no room is counted, so the field never gets higher. Always leaves
 * room to type in, so nothing changes its place when the field opens.
 */
function Chosen({
  options,
  onTaken,
}: {
  options: readonly ComboboxOption[]
  onTaken: (width: number) => void
}) {
  const row = React.useRef<HTMLSpanElement>(null)
  const seen = React.useRef<Map<string, number> | null>(null)
  const report = React.useEffectEvent(onTaken)

  React.useLayoutEffect(() => {
    const line = row.current
    const more = line?.lastElementChild
    if (!line || !(more instanceof HTMLElement)) return
    const chips = [...line.children].slice(0, -1) as HTMLElement[]

    const fit = () => {
      const room = line.clientWidth - Math.min(88, line.clientWidth * 0.3)
      for (const chip of chips) chip.style.display = ""
      more.style.display = "none"
      const wide = chips.map((chip) => chip.offsetWidth + 4)
      const total = wide.reduce((sum, width) => sum + width, -4)
      let shown = chips.length
      if (total > room) {
        let used = 34
        shown = 0
        while (shown < chips.length && used + wide[shown] <= room)
          used += wide[shown++]
        // The first one is always there, cut short if it has to be
        shown = Math.max(shown, 1)
      }
      chips.forEach((chip, index) => {
        chip.style.display = index < shown ? "" : "none"
        chip.style.maxWidth = `${shown < chips.length ? room - 34 : room}px`
      })
      const left = chips.length - shown
      more.style.display = left ? "" : "none"
      more.textContent = `+${left}`
      const end = left ? more : chips[shown - 1]
      const start = line.getBoundingClientRect()
      const side = end.getBoundingClientRect()
      report(
        getComputedStyle(line).direction === "rtl"
          ? start.right - side.left
          : side.right - start.left
      )
    }
    fit()

    const places = new Map(
      chips
        .filter((chip) => chip.style.display !== "none")
        .map((chip) => [chip.dataset.value!, chip.offsetLeft])
    )
    const before = seen.current
    seen.current = places
    if (before && !prefersReducedMotion()) {
      for (const chip of chips) {
        const now = places.get(chip.dataset.value!)
        if (now === undefined) continue
        const was = before.get(chip.dataset.value!)
        if (was === undefined)
          springTo(chip, { scale: [0.7, 1], opacity: [0, 1] })
        else if (Math.abs(was - now) > 1)
          springTo(chip, { translate: [`${was - now}px 0`, "0 0"] })
      }
    }
    const observer = new ResizeObserver(fit)
    observer.observe(line)
    return () => observer.disconnect()
  }, [options])

  return (
    <>
      <span className="sr-only">
        {options.map((option) => option.label).join(", ")}
      </span>
      <span ref={row} aria-hidden="true" className="flex gap-1 pt-0.5">
        {options.map((option) => (
          <span key={option.value} data-value={option.value} className={chip}>
            {option.label}
          </span>
        ))}
        <span className={cn(chip, "text-mystic-mute tabular-nums")} />
      </span>
    </>
  )
}

const chip =
  "mystic-badge h-4.5 shrink-0 truncate rounded-(--mystic-radius-key) px-1.5 text-xs/4.5 font-medium"

/** Only what matches is here. */
function Rows({ startAt }: { startAt?: string }) {
  const shown = ComboboxPrimitive.useFilteredItems<ComboboxOption>()
  // Hundreds of rows would be drawn before the sheet can move. Those out of sight wait, at the height of one line
  const many =
    shown.length > 60 && !shown.some(({ description }) => description)
  return shown.map((option) => (
    <ComboboxPrimitive.Item
      key={option.value}
      data-slot="combobox-item"
      data-value={option.value}
      data-start={option.value === startAt ? "" : undefined}
      value={option.value}
      disabled={option.disabled}
      className={cn(
        optionRow(option),
        many &&
          "[contain-intrinsic-height:auto_1.25rem] [content-visibility:auto]"
      )}
    >
      <span
        data-slot="combobox-item-text"
        className="max-w-full justify-self-start truncate"
      >
        <WithIcon icon={option.icon}>{option.label}</WithIcon>
      </span>
      {option.description ? (
        <span className={optionHint}>{option.description}</span>
      ) : null}
      <Tick
        className={cn(
          "col-start-2 row-start-1",
          option.description && "row-span-2"
        )}
      />
    </ComboboxPrimitive.Item>
  ))
}

/** The same in the row and in the field, so one can travel to the other. */
function WithIcon({
  icon,
  children,
}: {
  icon?: React.ReactNode
  children: React.ReactNode
}) {
  if (!icon) return children
  return (
    <span className="flex items-center gap-3">
      <span className="grid w-5 shrink-0 place-items-center">{icon}</span>
      {/* The server may call a country by another name than the browser */}
      <span className="min-w-0 truncate" suppressHydrationWarning>
        {children}
      </span>
    </span>
  )
}

/** Every word that was typed has to be somewhere in the option. */
function matches(option: ComboboxOption, query: string) {
  const hint = typeof option.description === "string" ? option.description : ""
  const text = plain(`${option.label} ${option.keywords ?? ""} ${hint}`)
  return wordsOf(query).every((word) => text.includes(word))
}

function GrowingPopup({
  rootRef,
  popupRef,
  actionsRef,
  pickedRef,
  open,
  value,
  labelledBy,
  children,
}: {
  rootRef: React.RefObject<HTMLDivElement | null>
  popupRef: React.RefObject<HTMLDivElement | null>
  actionsRef: React.RefObject<ComboboxPrimitive.Root.Actions | null>
  pickedRef: React.RefObject<Picked | null>
  open: boolean
  value: string | undefined
  labelledBy: string
  children: React.ReactNode
}) {
  const follow = useFieldSheet({
    slot: "combobox",
    rootRef,
    popupRef,
    pickedRef,
    open,
    value,
    searches: true,
    onGone: () => actionsRef.current?.unmount(),
  })

  const shown = ComboboxPrimitive.useFilteredItems<ComboboxOption>()
  const last = React.useRef(shown)
  React.useLayoutEffect(() => {
    if (last.current === shown) return
    last.current = shown
    const list = popupRef.current?.querySelector<HTMLElement>(
      "[data-slot=combobox-list]"
    )
    if (list) fadeEdges(list)
    follow()
  }, [shown, follow, popupRef])

  return (
    <ComboboxPrimitive.Popup
      ref={popupRef}
      data-slot="combobox-popup"
      aria-labelledby={labelledBy}
      className="group/popup pointer-events-none relative flex flex-col outline-none data-open:*:pointer-events-auto data-[side=top]:justify-end"
    >
      {children}
    </ComboboxPrimitive.Popup>
  )
}

export {
  Combobox,
  type ComboboxOption,
  type ComboboxProps,
  type ComboboxStatus,
}
