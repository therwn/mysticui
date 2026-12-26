"use client"

import * as React from "react"
import { Field } from "@base-ui/react/field"

import { cn } from "@/lib/utils"
import { weekStartOf } from "@/lib/mystic-dates"
import { useLanguage } from "@/lib/mystic-language"
import {
  Choice,
  choiceLegend,
  type ChoiceStatus,
} from "@/components/mystic/choice"
import { useFieldState, useFormReset } from "@/components/mystic/field"
import { ToggleGroup } from "@/components/mystic/toggle-group"

/** From Monday on, so they always arrive in the same order, wherever a week begins. */
const weekdays = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const

type Weekday = (typeof weekdays)[number]

type WeekdayPickerProps = {
  /** Names the days, such as "Repeat on". */
  label: string
  /** From Monday to Sunday, whatever was pressed first. */
  value?: readonly Weekday[]
  defaultValue?: readonly Weekday[]
  onValueChange?: (value: Weekday[]) => void
  /** Days that cannot be chosen. */
  off?: readonly Weekday[]
  /** The language of the names, and the day a week begins on. Without it, the one of the page. */
  locale?: string
  message?: React.ReactNode
  status?: ChoiceStatus
  /** A form gets every day under this name. */
  name?: string
  required?: boolean
  disabled?: boolean
  /** Applies to the whole field. */
  className?: string
}

/** The days of a week that something repeats on. Days beside each other melt into one stretch. */
function WeekdayPicker({
  label,
  value,
  defaultValue = [],
  onValueChange,
  off,
  locale,
  message: ownMessage,
  status: ownStatus = "idle",
  name,
  required,
  disabled,
  className,
}: WeekdayPickerProps) {
  const { status, message } = useFieldState(name, ownStatus, ownMessage)
  const language = useLanguage(locale)
  const [inner, setInner] = React.useState<readonly Weekday[]>(defaultValue)
  const current = value ?? inner
  const root = React.useRef<HTMLDivElement>(null)
  useFormReset(root, () => setInner(defaultValue))
  const options = React.useMemo(
    () =>
      daysOf(language).map((day) => ({
        ...day,
        disabled: off?.includes(day.value),
      })),
    [language, off]
  )

  return (
    <Field.Root
      ref={root}
      data-slot="weekday-picker"
      disabled={disabled}
      invalid={status === "error"}
      className={cn("relative text-start", className)}
    >
      <Choice status={status} message={message} messageClassName="pt-2 pb-0">
        <div aria-hidden="true" className={cn(choiceLegend, "pb-2")}>
          {label}
        </div>
        <ToggleGroup
          multiple
          iconOnly
          fullWidth
          label={label}
          options={options}
          disabled={disabled}
          data-status={status === "error" ? status : undefined}
          value={current}
          onValueChange={(next) => {
            const sorted = weekdays.filter((day) => next.includes(day))
            setInner(sorted)
            onValueChange?.(sorted)
          }}
        />
      </Choice>
      {name
        ? current.map((day) => (
            <input
              key={day}
              type="hidden"
              name={name}
              value={day}
              disabled={disabled}
            />
          ))
        : null}
      {/* What the browser and Form look at when nothing is chosen */}
      {required ? (
        <input
          aria-hidden="true"
          tabIndex={-1}
          data-name={name}
          value={current.join()}
          required
          disabled={disabled}
          onChange={() => {}}
          onFocus={() => root.current?.querySelector("button")?.focus()}
          className="pointer-events-none absolute inset-x-4 bottom-0 -z-1 h-px opacity-0"
        />
      ) : null}
    </Field.Root>
  )
}

/** The names in a language, from the day its week begins on. Short ones, or one letter where those are long. */
function daysOf(language: string) {
  // January 1, 2024 was a Monday
  const dates = weekdays.map((_, index) => Date.UTC(2024, 0, 1 + index))
  const write = (weekday: "long" | "short" | "narrow") => {
    const style = new Intl.DateTimeFormat(language, {
      weekday,
      timeZone: "UTC",
    })
    return dates.map((date) => style.format(date))
  }
  const long = write("long")
  const short = write("short").map((name) => name.replace(/\.$/, ""))
  const seen = short.every((name) => name.length <= 3) ? short : write("narrow")
  const days = weekdays.map((value, index) => ({
    value,
    label: long[index],
    icon: <span className="text-[0.8125rem]/5">{seen[index]}</span>,
  }))
  const start = (weekStartOf(language) + 6) % 7
  return [...days.slice(start), ...days.slice(0, start)]
}

export { WeekdayPicker, type Weekday, type WeekdayPickerProps }
