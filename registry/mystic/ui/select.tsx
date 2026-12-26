"use client"

import * as React from "react"
import { Field } from "@base-ui/react/field"
import { Select as SelectPrimitive } from "@base-ui/react/select"

import { cn } from "@/lib/utils"
import { prefersReducedMotion } from "@/lib/mystic-motion"
import { scopeOf, type Scope } from "@/lib/mystic-scope"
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
import { fadeEdges, Highlight, ScrollBar, Tick } from "@/components/mystic/list"
import { StatusIcon } from "@/components/mystic/status-icon"

type SelectStatus = FieldStatus

type SelectOption<Value extends string = string> = FieldOption<Value>

type SelectProps<Value extends string> = Omit<
  React.ComponentProps<"button">,
  "value" | "defaultValue" | "onChange" | "children" | "className" | "type"
> & {
  /** Rests inside the field and moves up when something is chosen. */
  label: React.ReactNode
  options: readonly SelectOption<Value>[]
  /** null or an empty string means nothing is chosen. */
  value?: Value | "" | null
  defaultValue?: Value | "" | null
  onValueChange?: (value: Value) => void
  /** One line under the field: help, or what the status means. Makes its own room. */
  message?: React.ReactNode
  /** While loading, the list does not open. */
  status?: SelectStatus
  required?: boolean
  /** Applies to the whole field, for example its width. */
  className?: string
}

function Select<Value extends string>({
  label,
  options,
  value,
  defaultValue = null,
  onValueChange,
  message: ownMessage,
  status: ownStatus = "idle",
  name,
  required,
  disabled,
  className,
  onBlur,
  ...props
}: SelectProps<Value>) {
  const { status, message } = useFieldState(name, ownStatus, ownMessage)
  const root = React.useRef<HTMLDivElement>(null)
  const popup = React.useRef<HTMLDivElement>(null)
  const actions = React.useRef<SelectPrimitive.Root.Actions>(null)
  const picked = React.useRef<Picked | null>(null)
  const labelId = React.useId()

  const [open, setOpen] = React.useState(false)
  const [scope, setScope] = React.useState<Scope>({})
  const [highlighted, setHighlighted] = React.useState<string>()
  const [inner, setInner] = React.useState(defaultValue)
  useFormReset(root, () => setInner(defaultValue))

  const current = value === undefined ? inner : value
  const selected = options.find((option) => option.value === current)
  const raised = open || selected !== undefined

  function pick(next: Value) {
    if (status === "loading") return
    const row = options.findIndex((option) => option.value === next)
    const text = popup.current?.querySelectorAll(
      "[data-slot=select-item-text]"
    )[row]
    // Typing on the closed field picks too, and then there is nothing to move
    picked.current =
      open && text
        ? { value: next, text, from: text.getBoundingClientRect() }
        : null
    setInner(next)
    onValueChange?.(next)
  }

  const face = (
    <>
      <span
        data-slot="select-value"
        className={cn(
          "absolute top-[calc(1.375rem+var(--mystic-half))] end-[calc(2.625rem+var(--mystic-half))] start-(--mystic-pad) truncate text-start text-sm/5",
          status !== "idle" && "end-[calc(4.25rem+var(--mystic-half))]"
        )}
      >
        {selected?.label}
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
      data-slot="select"
      disabled={disabled}
      invalid={status === "error"}
      className={cn("text-start", className)}
    >
      <SelectPrimitive.Root
        actionsRef={actions}
        name={name}
        required={required}
        disabled={disabled}
        items={options}
        value={selected?.value ?? null}
        onValueChange={(next: Value | null) => {
          // null: the chosen option is no longer in the list. The owner of the value decides
          if (next !== null) pick(next)
        }}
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
        onItemHighlighted={(item: Value | undefined) => setHighlighted(item)}
      >
        <FieldControl
          data-slot="select-control"
          status={status}
          disabled={disabled}
          // The open sheet lies over it, and nothing should show around its edge
          className={cn(
            // Below the sheet nobody sees the label and the arrow move, but Chrome drops frames for them
            "data-covered:[transition:background-color_.28s_ease,box-shadow_.28s_ease] data-covered:**:transition-none",
            open && "opacity-0"
          )}
        >
          <SelectPrimitive.Trigger
            aria-busy={status === "loading" || undefined}
            className="absolute inset-0 size-full cursor-pointer rounded-[inherit] text-inherit outline-none disabled:cursor-not-allowed aria-busy:cursor-progress"
            onBlur={(event) => {
              // Moving into the list is not leaving the field
              if (!popup.current?.contains(event.relatedTarget)) onBlur?.(event)
            }}
            {...props}
          >
            {face}
          </SelectPrimitive.Trigger>
          <SelectPrimitive.Label className={labelClass}>
            <span id={labelId}>{label}</span>
          </SelectPrimitive.Label>
        </FieldControl>

        {/* Above a dialog too, so that a click beside the list closes only the list. It starts at the
            top of the page: from anywhere else, the focus would scroll the page before it is placed */}
        <SelectPrimitive.Portal className="absolute inset-x-0 top-0 z-50">
          <SelectPrimitive.Positioner
            data-surface={scope.surface}
            data-density={scope.density}
            data-icons={scope.icons}
            alignItemWithTrigger={false}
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
            >
              <div
                data-slot="select-sheet"
                data-from="field"
                className="mystic-sheet relative min-h-(--mystic-height-control) shrink-0 rounded-(--mystic-radius-control)"
              >
                {/* Cut straight, the rows stay clear of the corners. A list that fades in a rounded cut makes Chrome drop frames */}
                <div className="relative h-full min-h-(--mystic-height-control) overflow-clip pt-(--mystic-height-control) group-data-[side=top]/popup:pt-0 group-data-[side=top]/popup:pb-(--mystic-height-control)">
                  <SelectPrimitive.List
                    data-slot="select-list"
                    aria-labelledby={labelId}
                    onScroll={(event) => fadeEdges(event.currentTarget)}
                    onKeyDown={(event) => {
                      // Tab takes the highlighted row along to the next field, like a native select
                      if (event.key !== "Tab") return
                      const row = options.find((it) => it.value === highlighted)
                      if (row && row !== selected && !row.disabled)
                        pick(row.value)
                      actions.current?.close()
                    }}
                    className={optionList}
                  >
                    <Highlight item={highlighted} />
                    <Rows options={options} />
                  </SelectPrimitive.List>
                  <ScrollBar />
                </div>
              </div>
              <div
                data-slot="select-face"
                data-status={status === "idle" ? undefined : status}
                aria-hidden="true"
                className="group/field absolute inset-x-0 top-0 h-(--mystic-height-control) cursor-pointer group-data-[side=top]/popup:top-auto group-data-[side=top]/popup:bottom-0"
                onClick={() => actions.current?.close()}
              >
                <span
                  className={cn(
                    labelClass,
                    !selected && "starting:translate-y-0 starting:scale-100"
                  )}
                >
                  {label}
                </span>
                {face}
              </div>
            </GrowingPopup>
          </SelectPrimitive.Positioner>
        </SelectPrimitive.Portal>
      </SelectPrimitive.Root>
      <FieldMessage status={status}>{message}</FieldMessage>
    </Field.Root>
  )
}

const Rows = React.memo(function Rows({
  options,
}: {
  options: readonly SelectOption[]
}) {
  return options.map((option) => (
    <SelectPrimitive.Item
      key={option.value}
      data-slot="select-item"
      value={option.value}
      label={lowerCase(option.label)}
      disabled={option.disabled}
      className={optionRow(option)}
    >
      <SelectPrimitive.ItemText
        data-slot="select-item-text"
        className="max-w-full justify-self-start truncate"
      >
        {option.label}
      </SelectPrimitive.ItemText>
      {option.description ? (
        <span className={optionHint}>{option.description}</span>
      ) : null}
      <Tick
        className={cn(
          "col-start-2 row-start-1",
          option.description && "row-span-2"
        )}
      />
    </SelectPrimitive.Item>
  ))
})

/** Typing "iz" has to find "İzmir", also when the browser speaks another language than the page. */
function lowerCase(text: string) {
  try {
    return text.toLocaleLowerCase(document.documentElement.lang || undefined)
  } catch {
    return text
  }
}

function GrowingPopup({
  rootRef,
  popupRef,
  actionsRef,
  pickedRef,
  open,
  value,
  children,
}: {
  rootRef: React.RefObject<HTMLDivElement | null>
  popupRef: React.RefObject<HTMLDivElement | null>
  actionsRef: React.RefObject<SelectPrimitive.Root.Actions | null>
  pickedRef: React.RefObject<Picked | null>
  open: boolean
  value: string | undefined
  children: React.ReactNode
}) {
  useFieldSheet({
    slot: "select",
    rootRef,
    popupRef,
    pickedRef,
    open,
    value,
    onGone: () => actionsRef.current?.unmount(),
  })

  return (
    <SelectPrimitive.Popup
      ref={popupRef}
      data-slot="select-popup"
      className="group/popup relative flex flex-col outline-none data-[side=top]:justify-end"
    >
      {children}
    </SelectPrimitive.Popup>
  )
}

export { Select, type SelectOption, type SelectProps, type SelectStatus }
