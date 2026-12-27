"use client"

import * as React from "react"
import { flushSync } from "react-dom"
import { Field } from "@base-ui/react/field"
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"

import { cn } from "@/lib/utils"
import { readColor, type Shade } from "@/lib/mystic-colors"
import { prefersReducedMotion, shake } from "@/lib/mystic-motion"
import { scopeOf, type Scope } from "@/lib/mystic-scope"
import {
  ColorTools,
  firstColor,
  useColor,
  type ColorToolsProps,
} from "@/components/mystic/color-panel"
import {
  FieldControl,
  fieldLabel,
  FieldMessage,
  useFieldState,
  useFormReset,
  type FieldStatus,
} from "@/components/mystic/field"
import {
  stayInside,
  useFieldSheet,
  type Picked,
} from "@/components/mystic/field-sheet"
import { fadeEdges, ScrollBar } from "@/components/mystic/list"
import { RollingSign } from "@/components/mystic/rolling-number"
import { StatusIcon } from "@/components/mystic/status-icon"

type ColorPickerProps = ColorToolsProps & {
  /** Rests inside the field and moves up when there is something to read below it. */
  label: React.ReactNode
  /** "#3b82f6", in small letters. With `opacity` also "#3b82f680". Null while nothing is chosen. */
  value?: string | null
  defaultValue?: string | null
  /** Called all the way while something is dragged. */
  onValueChange?: (value: string) => void
  /** Called once, when it is let go or typed. Save here. */
  onValueCommitted?: (value: string) => void
  /** One line under the field: help, or what the status means. Makes its own room. */
  message?: React.ReactNode
  status?: FieldStatus
  /** A form gets the same text as `value`. */
  name?: string
  required?: boolean
  disabled?: boolean
  id?: string
  ref?: React.Ref<HTMLButtonElement>
  onBlur?: React.FocusEventHandler<HTMLElement>
  /** Applies to the whole field, for example its width. */
  className?: string
}

/** A field that holds a color. It opens into the shades, and what is typed into it is read as a color too. */
function ColorPicker({
  label,
  value,
  defaultValue,
  onValueChange,
  onValueCommitted,
  opacity = false,
  message: ownMessage,
  status: ownStatus = "idle",
  name,
  required,
  disabled,
  id,
  ref,
  onBlur,
  className,
  ...tools
}: ColorPickerProps) {
  const { status, message } = useFieldState(name, ownStatus, ownMessage)
  const root = React.useRef<HTMLDivElement>(null)
  const popup = React.useRef<HTMLDivElement>(null)
  const trigger = React.useRef<HTMLButtonElement>(null)
  const typed = React.useRef<HTMLInputElement>(null)
  const actions = React.useRef<PopoverPrimitive.Root.Actions>(null)
  const ids = React.useId()

  const [open, setOpen] = React.useState(false)
  const [scope, setScope] = React.useState<Scope>({})
  const [query, setQuery] = React.useState("")
  const color = useColor({
    value,
    defaultValue,
    opacity,
    onValueChange,
    onValueCommitted,
  })
  const { current, shade } = color
  useFormReset(root, color.reset)
  const raised = open || current !== null

  // Whatever is chosen in the sheet takes the place of what was being typed
  function change(next: Shade) {
    if (query) setQuery("")
    color.change(next)
  }

  function take(hex: string) {
    if (query) setQuery("")
    color.take(hex)
  }

  function type(text: string) {
    setQuery(text)
    // A short one may still become a long one, so it waits for Enter
    if (!/^#?([\da-f]{6}|[\da-f]{8})$/i.test(text.trim())) return
    const hex = readColor(text)
    if (!hex) return
    take(hex)
    setQuery(text)
  }

  function show() {
    flushSync(() => {
      setScope(scopeOf(root.current))
      setOpen(true)
    })
  }

  const dot = current ?? "transparent"
  const face = (
    <>
      <span
        id={`${ids}-value`}
        data-slot="color-picker-value"
        className={cn(
          "absolute top-[calc(1.375rem+var(--mystic-half))] end-[calc(3rem+var(--mystic-half))] start-(--mystic-pad) truncate text-start font-mono text-[0.8125rem]/5 transition-colors duration-200",
          !current && "transition-opacity delay-120 starting:opacity-0",
          open && !current && "text-mystic-mute",
          open && query && "invisible"
        )}
      >
        {current ? (
          <Hex value={current} light={shade.v} />
        ) : open ? (
          firstColor.toUpperCase()
        ) : null}
      </span>
      {status === "idle" ? null : (
        <StatusIcon
          status={status}
          className="absolute top-[calc(0.9375rem+var(--mystic-half))] end-[calc(3rem+var(--mystic-half))] text-mystic-mute"
        />
      )}
      <span
        className={cn(
          "absolute top-[calc(0.75rem+var(--mystic-half))] end-(--mystic-pad-small) size-6 rounded-(--mystic-radius-key)",
          current ? "mystic-swatch" : "mystic-well"
        )}
        style={{ "--mystic-swatch": dot } as React.CSSProperties}
      />
    </>
  )
  const labelClass = cn(
    fieldLabel,
    "max-w-[calc(100%-4rem)]",
    status !== "idle" && "max-w-[calc(100%-5.5rem)]",
    raised && "-translate-y-2 scale-[.857]"
  )

  return (
    <Field.Root
      ref={root}
      data-slot="color-picker"
      disabled={disabled}
      invalid={status === "error"}
      className={cn("text-start", className)}
    >
      <PopoverPrimitive.Root
        actionsRef={actions}
        // Like Select: a click beside the sheet closes it and does nothing else
        modal
        open={open}
        onOpenChange={(next, details) => {
          if (next && status === "loading") return details.cancel()
          if (next) setScope(scopeOf(root.current))
          // The sheet shrinks back into the field first
          else if (!prefersReducedMotion()) details.preventUnmountOnClose()
          setOpen(next)
        }}
      >
        <FieldControl
          data-slot="color-picker-control"
          status={status}
          disabled={disabled}
          className={cn(
            "data-covered:[transition:background-color_.28s_ease,box-shadow_.28s_ease] data-covered:**:transition-none",
            open && "opacity-0"
          )}
        >
          <PopoverPrimitive.Trigger
            ref={(node: HTMLElement | null) => {
              trigger.current = node as HTMLButtonElement | null
              if (typeof ref === "function") return ref(trigger.current)
              if (ref) ref.current = trigger.current
            }}
            id={id}
            role="combobox"
            aria-haspopup="dialog"
            aria-labelledby={`${ids}-label ${ids}-value`}
            aria-describedby={message ? `${ids}-message` : undefined}
            aria-invalid={status === "error" || undefined}
            aria-required={required || undefined}
            aria-busy={status === "loading" || undefined}
            disabled={disabled}
            className="absolute inset-0 size-full cursor-pointer rounded-[inherit] text-inherit outline-none disabled:cursor-not-allowed aria-busy:cursor-progress"
            onBlur={(event) => {
              // Moving into the shades is not leaving the field
              if (!popup.current?.contains(event.relatedTarget)) onBlur?.(event)
            }}
            onKeyDown={(event) => {
              const { key, ctrlKey, metaKey, altKey } = event
              if (open || ctrlKey || metaKey) return
              if (key === "ArrowDown") {
                event.preventDefault()
                if (status !== "loading") show()
                return
              }
              if (!/^[#\da-z]$/i.test(key) || altKey) return
              // Typing on the closed field opens it, and the letter lands in there
              event.preventBaseUIHandler()
              if (status === "loading") return
              show()
              typed.current?.focus({ preventScroll: true })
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
              value={current ?? ""}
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
            align="start"
            collisionPadding={8}
            className={cn(
              "z-50 w-(--anchor-width) min-w-64 outline-none",
              scope.theme
            )}
          >
            <GrowingPopup
              rootRef={root}
              popupRef={popup}
              actionsRef={actions}
              open={open}
              labelledBy={`${ids}-label`}
              onGone={() => setQuery("")}
              onKeyDown={(event) => {
                stayInside(event)
                // Letters go to the field from anywhere in the sheet
                const { key, ctrlKey, metaKey, altKey } = event
                const field = typed.current
                // The numbers are typed where they are
                if (!field || event.target instanceof HTMLInputElement) return
                if (ctrlKey || metaKey || altKey || !/^[#\da-z]$/i.test(key))
                  return
                field.focus({ preventScroll: true })
              }}
            >
              <div
                data-slot="color-picker-sheet"
                data-from="field"
                className="mystic-sheet relative min-h-(--mystic-height-control) shrink-0 rounded-(--mystic-radius-control) group-data-[align=end]/popup:ms-auto"
              >
                <div className="flex h-full min-h-(--mystic-height-control) [clip-path:inset(0_0_.5rem)] group-data-[align=end]/popup:justify-end group-data-[side=top]/popup:[clip-path:inset(.5rem_0_0)]">
                  <div className="relative h-full min-h-(--mystic-height-control) w-[100cqw] shrink-0 overflow-clip pt-(--mystic-height-control) group-data-[side=top]/popup:flex group-data-[side=top]/popup:flex-col group-data-[side=top]/popup:justify-end group-data-[side=top]/popup:pt-0 group-data-[side=top]/popup:pb-(--mystic-height-control)">
                    <div
                      data-slot="color-picker-list"
                      onScroll={(event) => fadeEdges(event.currentTarget)}
                      className="relative max-h-[calc(var(--available-height,100vh)-var(--mystic-height-control))] shrink-0 overflow-y-auto overscroll-contain px-2 pt-1 pb-2 data-bar:[mask-image:linear-gradient(transparent,#000_var(--above,0px),#000_calc(100%-var(--below,0px)),transparent)] [scrollbar-width:none] group-data-[side=top]/popup:pt-2 group-data-[side=top]/popup:pb-1"
                    >
                      <ColorTools
                        {...tools}
                        opacity={opacity}
                        color={{ ...color, change, take }}
                      />
                    </div>
                    <ScrollBar />
                  </div>
                </div>
              </div>
              <div
                data-slot="color-picker-face"
                data-status={status === "idle" ? undefined : status}
                className="group/field absolute start-0 top-0 h-(--mystic-height-control) w-full group-data-[align=end]/popup:start-auto group-data-[align=end]/popup:end-0 group-data-[side=top]/popup:top-auto group-data-[side=top]/popup:bottom-0"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    labelClass,
                    !current && "starting:translate-y-0 starting:scale-100"
                  )}
                >
                  {label}
                </span>
                <div aria-hidden="true" className="pointer-events-none">
                  {face}
                </div>
                <input
                  ref={typed}
                  aria-labelledby={`${ids}-label`}
                  autoComplete="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  value={query}
                  onChange={(event) => type(event.target.value)}
                  className={cn(
                    "absolute inset-0 size-full rounded-[inherit] bg-transparent ps-(--mystic-pad) pe-[calc(3rem+var(--mystic-half))] pt-[calc(1.375rem+var(--mystic-half))] pb-[calc(0.375rem+var(--mystic-half))] font-mono text-[0.8125rem]/5 text-inherit caret-mystic-ink outline-none selection:bg-mystic-ink/15 pointer-coarse:text-base/5",
                    !open && "opacity-0"
                  )}
                  onKeyDown={(event) => {
                    const read = query ? readColor(query) : current
                    // What has not counted yet is taken back first
                    if (event.key === "Escape" && read !== current) {
                      event.stopPropagation()
                      setQuery("")
                    }
                    if (event.key !== "Enter") return
                    event.preventDefault()
                    if (!query) return actions.current?.close()
                    const hex = readColor(query)
                    if (hex) {
                      take(hex)
                      actions.current?.close()
                    } else if (!prefersReducedMotion())
                      shake(event.currentTarget)
                  }}
                  onBlur={() => {
                    // Going on with Tab means it too. What cannot be read is forgotten
                    const hex = query && readColor(query)
                    if (hex && hex !== current) take(hex)
                    setQuery("")
                  }}
                  onCopy={(event) => {
                    // Nothing is selected in it, but the color is what one means
                    if (query || !current) return
                    event.preventDefault()
                    event.clipboardData.setData("text/plain", current)
                  }}
                />
                {/* The keyboard closes with Escape. This is where the pointer looks for it */}
                <span
                  aria-hidden="true"
                  className="absolute end-0 top-0 h-(--mystic-height-control) w-(--mystic-height-control) cursor-pointer"
                  onPointerDown={(event) => event.preventDefault()}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => actions.current?.close()}
                />
              </div>
            </GrowingPopup>
          </PopoverPrimitive.Positioner>
        </PopoverPrimitive.Portal>
      </PopoverPrimitive.Root>
      <div id={`${ids}-message`}>
        <FieldMessage status={status}>{message}</FieldMessage>
      </div>
    </Field.Root>
  )
}

/** Every digit rolls by itself. In one width for all, or the code would shiver while a color is dragged. */
function Hex({ value, light }: { value: string; light: number }) {
  return (
    <>
      <span className="sr-only">{value}</span>
      <span aria-hidden="true" dir="ltr" className="inline-flex">
        {[...value.toUpperCase()].map((sign, place) => (
          <RollingSign key={place} value={light}>
            {sign}
          </RollingSign>
        ))}
      </span>
    </>
  )
}

/** The field itself opens into the shades, see useFieldSheet. */
function GrowingPopup({
  rootRef,
  popupRef,
  actionsRef,
  open,
  labelledBy,
  onGone,
  onKeyDown,
  children,
}: {
  rootRef: React.RefObject<HTMLDivElement | null>
  popupRef: React.RefObject<HTMLDivElement | null>
  actionsRef: React.RefObject<PopoverPrimitive.Root.Actions | null>
  open: boolean
  labelledBy: string
  onGone: () => void
  onKeyDown: React.KeyboardEventHandler<HTMLElement>
  children: React.ReactNode
}) {
  // Nothing travels to the field: it shows the color all along
  const picked = React.useRef<Picked | null>(null)
  useFieldSheet({
    slot: "color-picker",
    rootRef,
    popupRef,
    pickedRef: picked,
    open,
    value: undefined,
    onGone: () => actionsRef.current?.unmount(),
  })
  // Also without motion, when it leaves the page by itself
  const gone = React.useEffectEvent(onGone)
  React.useEffect(() => () => gone(), [])

  return (
    <PopoverPrimitive.Popup
      ref={popupRef}
      data-slot="color-picker-popup"
      aria-labelledby={labelledBy}
      // The letter that opened it has put the keyboard into the field already
      initialFocus={() => {
        const sheet = popupRef.current
        // In a low window the page would scroll to where the sheet is before it has its height
        if (!sheet?.contains(document.activeElement))
          sheet
            ?.querySelector<HTMLElement>("[role=slider]")
            ?.focus({ preventScroll: true })
        return false
      }}
      finalFocus={false}
      onKeyDown={onKeyDown}
      className="group/popup pointer-events-none @container relative flex flex-col outline-none data-open:*:pointer-events-auto data-[side=top]:justify-end"
    >
      {children}
    </PopoverPrimitive.Popup>
  )
}

export {
  ColorPanel,
  type ColorPanelProps,
} from "@/components/mystic/color-panel"
export { ColorPicker, type ColorPickerProps }
