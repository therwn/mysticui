"use client"

import * as React from "react"
import { Field } from "@base-ui/react/field"

import { cn } from "@/lib/utils"
import {
  minutesIn,
  readDuration,
  splitDuration,
  unitName,
  type DurationUnit,
} from "@/lib/mystic-durations"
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
import { RollingNumber } from "@/components/mystic/rolling-number"
import { StatusIcon } from "@/components/mystic/status-icon"
import { TypedText } from "@/components/mystic/typed-text"

type DurationFieldProps = {
  /** Rests inside the field and moves up when there is something to read below it. */
  label: React.ReactNode
  /** In whole minutes, whatever is shown. null is an empty field. */
  value?: number | null
  defaultValue?: number | null
  /** null when it was emptied. */
  onValueChange?: (value: number | null) => void
  /** From the largest to the smallest. */
  units?: readonly DurationUnit[]
  /** What the arrow keys add to the minutes. */
  step?: number
  min?: number
  max?: number
  /** The language of the units. Without it, that of the page. */
  locale?: string
  /** One line under the field: help, or what the status means. Makes its own room. */
  message?: React.ReactNode
  status?: FieldStatus
  /** A form gets the minutes. */
  name?: string
  required?: boolean
  disabled?: boolean
  readOnly?: boolean
  onBlur?: (event: React.FocusEvent<HTMLElement>) => void
  ref?: React.Ref<HTMLInputElement>
  /** Applies to the whole field, for example its width. */
  className?: string
}

const hoursAndMinutes: readonly DurationUnit[] = ["hour", "minute"]
const digits: Record<DurationUnit, number> = { day: 3, hour: 3, minute: 3 }

/** How long something takes. Hours and minutes stand side by side, and each is typed or counted. */
function DurationField({
  label,
  value,
  defaultValue = null,
  onValueChange,
  units = hoursAndMinutes,
  step = 5,
  min = 0,
  max = Infinity,
  locale,
  message: ownMessage,
  status: ownStatus = "idle",
  name,
  required,
  disabled,
  readOnly,
  onBlur,
  ref,
  className,
}: DurationFieldProps) {
  const { status, message } = useFieldState(name, ownStatus, ownMessage)
  const root = React.useRef<HTMLDivElement>(null)
  const parts = React.useRef<HTMLDivElement>(null)
  const ids = React.useId()
  const language = useLanguage(locale)
  const [inner, setInner] = React.useState(defaultValue)
  const [focused, setFocused] = React.useState(false)
  // What is being typed. "90" minutes stay 90 until the field is left
  const [draft, setDraft] = React.useState<string[] | null>(null)
  const [rolling, setRolling] = React.useState(0)
  const current = value === undefined ? inner : value
  useFormReset(root, () => {
    setInner(defaultValue)
    setDraft(null)
  })

  React.useEffect(() => {
    if (!rolling) return
    const timer = setTimeout(() => setRolling(0), 700)
    return () => clearTimeout(timer)
  }, [rolling])

  const shown =
    draft ??
    (current === null
      ? units.map(() => "")
      : splitDuration(current, units).map(String))
  const raised = focused || current !== null
  const locked = disabled || readOnly || status === "loading"

  function change(next: number | null) {
    setInner(next)
    if (next !== current) onValueChange?.(next)
  }

  const inputs = () => [
    ...(parts.current?.querySelectorAll<HTMLInputElement>("input") ?? []),
  ]
  function go(index: number) {
    const input = inputs()[index]
    input?.focus({ preventScroll: true })
    input?.select()
  }

  function type(index: number, text: string) {
    const clean = text.replace(/\D/g, "").slice(0, digits[units[index]])
    const next = shown.map((part, at) => (at === index ? clean : part))
    setDraft(next)
    setRolling(0)
    change(
      next.every((part) => !part)
        ? null
        : next.reduce(
            (sum, part, at) => sum + Number(part) * minutesIn[units[at]],
            0
          )
    )
    // Two digits are all a unit needs that is counted within a larger one
    if (index < units.length - 1 && clean.length === 2) go(index + 1)
  }

  function count(index: number, way: number, input: HTMLElement) {
    const size = units[index] === "minute" ? step : minutesIn[units[index]]
    const was = current ?? 0
    // From 1 h 32 it goes to 1 h 35, and not to 1 h 37
    const even =
      units[index] === "minute"
        ? way > 0
          ? Math.floor(was / size) * size + size
          : Math.ceil(was / size) * size - size
        : was + way * size
    const next = Math.min(max, Math.max(min, even))
    setDraft(null)
    if (current !== null && next === was) {
      if (!prefersReducedMotion())
        springTo(input, {
          translate: ["0 0", `0 ${way > 0 ? -3 : 3}px`, "0 0"],
        })
      return
    }
    setRolling((times) => times + 1)
    change(next)
    requestAnimationFrame(() => inputs()[index]?.select())
  }

  return (
    <Field.Root
      ref={root}
      data-slot="duration-field"
      disabled={disabled}
      invalid={status === "error"}
      className={cn("text-start", className)}
    >
      <FieldControl
        data-slot="duration-field-control"
        status={status}
        disabled={disabled}
        className={cn(!disabled && "cursor-text")}
        // A press beside the digits goes to the first ones
        onMouseDown={(event) => {
          if (event.target instanceof HTMLInputElement || disabled) return
          event.preventDefault()
          go(focused ? units.length - 1 : 0)
        }}
      >
        <span
          id={`${ids}-label`}
          className={cn(
            fieldLabel,
            status !== "idle" && "max-w-[calc(100%-3.75rem)]",
            raised && "-translate-y-2 scale-[.857]",
            focused && status !== "error" && "text-mystic-ink"
          )}
        >
          {label}
        </span>
        <div
          ref={parts}
          role="group"
          aria-labelledby={`${ids}-label`}
          aria-describedby={message ? `${ids}-message` : undefined}
          onFocus={() => setFocused(true)}
          onBlur={(event) => {
            if (event.currentTarget.contains(event.relatedTarget)) return
            setFocused(false)
            // 90 minutes are an hour and a half from here on
            if (draft && current !== null) {
              const held = Math.min(max, Math.max(min, current))
              if (
                splitDuration(held, units).join() !== draft.map(Number).join()
              )
                setRolling((times) => times + 1)
              change(held)
            }
            setDraft(null)
            onBlur?.(event)
          }}
          className={cn(
            "absolute start-(--mystic-pad) top-[calc(1.375rem+var(--mystic-half))] flex h-5 items-center gap-2 text-sm/5 transition-opacity duration-200 pointer-coarse:text-base/5",
            // The label has to be out of the way first
            raised ? "delay-100" : "opacity-0"
          )}
        >
          {units.map((unit, index) => (
            <Part
              key={unit}
              unit={unit}
              text={shown[index]}
              locale={language}
              labelledBy={`${ids}-label`}
              id={`${ids}-${unit}`}
              max={unit === "minute" && index ? 59 : undefined}
              rolling={rolling > 0}
              busy={status === "loading"}
              invalid={status === "error"}
              required={required && index === 0}
              disabled={disabled}
              readOnly={readOnly || status === "loading"}
              ref={index ? undefined : ref}
              onType={(text) => type(index, text)}
              onKeyDown={(event) => {
                const { key, currentTarget: input } = event
                const at = input.selectionStart ?? 0
                const none = at === input.selectionEnd
                if (key === "ArrowUp" || key === "ArrowDown") {
                  event.preventDefault()
                  if (!locked) count(index, key === "ArrowUp" ? 1 : -1, input)
                } else if (
                  key === "ArrowLeft" &&
                  (at === 0 || !none) &&
                  index
                ) {
                  event.preventDefault()
                  go(index - 1)
                } else if (
                  key === "ArrowRight" &&
                  (at === input.value.length || !none) &&
                  index < units.length - 1
                ) {
                  event.preventDefault()
                  go(index + 1)
                } else if (key === "Backspace" && !input.value && index) {
                  event.preventDefault()
                  go(index - 1)
                } else if (
                  // What people type between the two
                  /^[:., hHsSgGdD]$/.test(key) &&
                  !event.ctrlKey &&
                  !event.metaKey
                ) {
                  event.preventDefault()
                  if (index < units.length - 1 && input.value) go(index + 1)
                }
              }}
              onPaste={(event) => {
                const minutes = readDuration(
                  event.clipboardData.getData("text")
                )
                if (minutes === null || locked) return
                event.preventDefault()
                setDraft(null)
                change(Math.min(max, Math.max(min, minutes)))
              }}
            />
          ))}
        </div>
        {name ? (
          <input
            type="hidden"
            name={name}
            value={current ?? ""}
            disabled={disabled}
          />
        ) : null}
        {status === "idle" ? null : (
          <StatusIcon
            status={status}
            className="pointer-events-none absolute end-(--mystic-pad) top-[calc(0.9375rem+var(--mystic-half))] text-mystic-mute"
          />
        )}
      </FieldControl>
      <div id={`${ids}-message`}>
        <FieldMessage status={status}>{message}</FieldMessage>
      </div>
    </Field.Root>
  )
}

/** One number and its unit. The input is as wide as what stands in it. */
function Part({
  unit,
  text,
  locale,
  id,
  labelledBy,
  max,
  rolling,
  busy,
  invalid,
  required,
  disabled,
  readOnly,
  onType,
  onKeyDown,
  onPaste,
  ref,
}: {
  unit: DurationUnit
  text: string
  locale: string
  id: string
  labelledBy: string
  max?: number
  rolling: boolean
  busy: boolean
  invalid: boolean
  required?: boolean
  disabled?: boolean
  readOnly?: boolean
  onType: (text: string) => void
  onKeyDown: React.KeyboardEventHandler<HTMLInputElement>
  onPaste: React.ClipboardEventHandler<HTMLInputElement>
  ref?: React.Ref<HTMLInputElement>
}) {
  const input = React.useRef<HTMLInputElement>(null)
  React.useImperativeHandle(ref, () => input.current!)
  const many = Number(text)
  return (
    <span className="flex items-baseline gap-1">
      <span className="relative block h-5">
        {/* Gives the input its width */}
        <span aria-hidden="true" className="invisible block tabular-nums">
          {text || "0"}
        </span>
        <input
          ref={input}
          value={text}
          onChange={(event) => onType(event.target.value)}
          onFocus={(event) => event.target.select()}
          // The first press takes the whole number, as the calendar of a phone does
          onMouseUp={(event) => {
            const { currentTarget: field } = event
            if (field.selectionStart === field.selectionEnd) field.select()
          }}
          onKeyDown={onKeyDown}
          onPaste={onPaste}
          inputMode="numeric"
          autoComplete="off"
          role="spinbutton"
          aria-valuenow={text ? many : undefined}
          aria-valuemin={0}
          aria-valuemax={max}
          aria-valuetext={
            text ? `${many} ${unitName(unit, many, locale, "long")}` : undefined
          }
          aria-labelledby={`${labelledBy} ${id}`}
          aria-busy={busy || undefined}
          aria-invalid={invalid || undefined}
          aria-required={required || undefined}
          disabled={disabled}
          readOnly={readOnly}
          placeholder="0"
          className="absolute -inset-x-1 inset-y-0 rounded-(--mystic-radius-key) bg-transparent px-1 text-transparent tabular-nums caret-mystic-ink outline-none selection:bg-mystic-ink/15 selection:text-transparent placeholder:text-mystic-mute disabled:cursor-not-allowed pointer-coarse:-inset-y-3.5 forced-colors:text-[CanvasText]"
        />
        {rolling ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 whitespace-pre"
          >
            <RollingNumber value={many}>{text}</RollingNumber>
          </span>
        ) : (
          <TypedText text={text} input={input} className="tabular-nums" />
        )}
      </span>
      <span id={id} className="text-mystic-mute">
        <span aria-hidden="true">{unitName(unit, many, locale)}</span>
        <span className="sr-only">{unitName(unit, 2, locale, "long")}</span>
      </span>
    </span>
  )
}

export { DurationField, type DurationFieldProps }
