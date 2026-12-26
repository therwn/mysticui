"use client"

import * as React from "react"
import { Field } from "@base-ui/react/field"
import { NumberField as NumberPrimitive } from "@base-ui/react/number-field"

import { cn } from "@/lib/utils"
import { useLanguage } from "@/lib/mystic-language"
import { prefersReducedMotion, springTo } from "@/lib/mystic-motion"
import {
  FieldControl,
  fieldLabel,
  FieldMessage,
  useFieldState,
  useFormReset,
  type FieldStatus,
} from "@/components/mystic/field"
import { MinusIcon, PlusIcon } from "@/components/mystic/icons"
import { RollingNumber } from "@/components/mystic/rolling-number"
import { StatusIcon } from "@/components/mystic/status-icon"

type NumberFieldProps = Omit<
  React.ComponentProps<"input">,
  | "value"
  | "defaultValue"
  | "onChange"
  | "className"
  | "type"
  | "min"
  | "max"
  | "step"
> & {
  /** Rests inside the field and moves up when there is something to read below it. */
  label: React.ReactNode
  /** null is an empty field. */
  value?: number | null
  defaultValue?: number | null
  /** null when it was emptied. */
  onValueChange?: (value: number | null) => void
  min?: number
  max?: number
  /** What one press adds. With Shift it is ten times that. */
  step?: number
  /** The options of Intl.NumberFormat: a currency, a unit, a percentage, decimals. */
  format?: Intl.NumberFormatOptions
  /** The language of the number. Without it, that of the page. */
  locale?: string
  /** The names of the two buttons for screen readers. */
  increaseLabel?: string
  decreaseLabel?: string
  /** One line under the field: help, or what the status means. Makes its own room. */
  message?: React.ReactNode
  status?: FieldStatus
  /** Applies to the whole field, for example its width. */
  className?: string
}

const stepped = new Set([
  "increment-press",
  "decrement-press",
  "keyboard",
  "wheel",
])

/** An exact number, typed or counted up and down. The digits that change roll over. */
function NumberField({
  label,
  value,
  defaultValue = null,
  onValueChange,
  min,
  max,
  step = 1,
  format,
  locale,
  increaseLabel = "Increase",
  decreaseLabel = "Decrease",
  message: ownMessage,
  status: ownStatus = "idle",
  className,
  name,
  id,
  required,
  disabled,
  readOnly,
  placeholder,
  onKeyDown,
  ...props
}: NumberFieldProps) {
  const { status, message } = useFieldState(name, ownStatus, ownMessage)
  const root = React.useRef<HTMLDivElement>(null)
  const [inner, setInner] = React.useState(defaultValue)
  const [rolling, setRolling] = React.useState(0)
  const current = value === undefined ? inner : value
  const language = useLanguage(locale)
  useFormReset(root, () => setInner(defaultValue))

  // The rolling digits lie over the text only while they move. What is typed and selected is the text itself
  React.useEffect(() => {
    if (!rolling) return
    const timer = setTimeout(() => setRolling(0), 700)
    return () => clearTimeout(timer)
  }, [rolling])

  return (
    <Field.Root
      ref={root}
      data-slot="number-field"
      name={name}
      disabled={disabled}
      invalid={status === "error"}
      className={cn("text-start", className)}
    >
      <NumberPrimitive.Root
        id={id}
        value={current}
        onValueChange={(next, details) => {
          if (stepped.has(details.reason)) setRolling((times) => times + 1)
          else setRolling(0)
          setInner(next)
          onValueChange?.(next)
        }}
        min={min}
        max={max}
        step={step}
        largeStep={step * 10}
        smallStep={step}
        format={format}
        locale={language}
        required={required}
        readOnly={readOnly}
      >
        <FieldControl
          data-slot="number-field-control"
          status={status}
          disabled={disabled}
        >
          <NumberPrimitive.Input
            // The label reads :placeholder-shown, so there always has to be one.
            // On touch the text is 16px, or iOS zooms the page in
            placeholder={placeholder || " "}
            aria-busy={status === "loading" || undefined}
            className={cn(
              "peer absolute inset-0 size-full rounded-[inherit] bg-transparent ps-(--mystic-pad) pe-[calc(4.75rem+2*var(--mystic-step))] pt-[calc(1.375rem+var(--mystic-half))] pb-[calc(0.375rem+var(--mystic-half))] text-sm/5 text-inherit tabular-nums caret-mystic-ink outline-none placeholder:text-mystic-mute placeholder:opacity-0 placeholder:transition-opacity placeholder:duration-200 group-data-status/field:pe-[calc(6.375rem+2*var(--mystic-step))] pointer-coarse:text-base/5 focus:placeholder:opacity-85 disabled:cursor-not-allowed",
              rolling > 0 && "text-transparent selection:text-transparent"
            )}
            onKeyDown={(event) => {
              onKeyDown?.(event)
              const up = event.key === "ArrowUp"
              const stop = up
                ? max
                : event.key === "ArrowDown"
                  ? min
                  : undefined
              if (stop !== undefined && current === stop)
                knock(event.currentTarget, up)
            }}
            {...props}
            render={(input, state) => (
              <>
                <input {...input} />
                <span
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute start-(--mystic-pad) end-[calc(4.75rem+2*var(--mystic-step))] top-[calc(1.375rem+var(--mystic-half))] overflow-clip text-sm/5 whitespace-pre group-data-status/field:end-[calc(6.375rem+2*var(--mystic-step))] pointer-coarse:text-base/5",
                    !rolling && "invisible"
                  )}
                >
                  <RollingNumber value={state.value ?? 0}>
                    {state.inputValue}
                  </RollingNumber>
                </span>
              </>
            )}
          />
          <Field.Label
            className={cn(
              fieldLabel,
              "max-w-[calc(100%-6rem)] group-data-status/field:max-w-[calc(100%-7.5rem)] peer-focus:-translate-y-2 peer-focus:scale-[.857] peer-focus:not-group-data-[status=error]/field:text-mystic-ink peer-not-placeholder-shown:-translate-y-2 peer-not-placeholder-shown:scale-[.857]"
            )}
          >
            {label}
          </Field.Label>
          {status === "idle" ? null : (
            <StatusIcon
              status={status}
              className="pointer-events-none absolute end-[calc(4.75rem+2*var(--mystic-step))] top-[calc(0.9375rem+var(--mystic-half))] text-mystic-mute"
            />
          )}
          <NumberPrimitive.Decrement
            aria-label={decreaseLabel}
            className={cn(button, "end-[calc(2.5rem+var(--mystic-step))]")}
          >
            <MinusIcon />
          </NumberPrimitive.Decrement>
          <NumberPrimitive.Increment
            aria-label={increaseLabel}
            className={cn(button, "end-2")}
          >
            <PlusIcon />
          </NumberPrimitive.Increment>
        </FieldControl>
      </NumberPrimitive.Root>
      <FieldMessage status={status}>{message}</FieldMessage>
    </Field.Root>
  )
}

const button =
  "absolute top-2 grid size-(--mystic-height-small) cursor-pointer place-items-center rounded-(--mystic-radius-small) text-mystic-mute outline-0 outline-(--mystic-ring) transition-[color,opacity,scale] duration-200 select-none [-webkit-tap-highlight-color:transparent] hover:text-mystic-ink focus-visible:outline-2 active:not-data-disabled:scale-88 data-disabled:cursor-not-allowed data-disabled:opacity-38 data-disabled:hover:text-mystic-mute in-data-[disabled]:cursor-not-allowed pointer-coarse:after:absolute pointer-coarse:after:-inset-y-2 pointer-coarse:after:inset-x-0"

/** The number has reached its end, and knocks against it. */
function knock(input: HTMLElement, up: boolean) {
  if (prefersReducedMotion()) return
  springTo(input, {
    translate: ["0 0", `0 ${up ? -3 : 3}px`, "0 0"],
  })
}

export { NumberField, type NumberFieldProps }
