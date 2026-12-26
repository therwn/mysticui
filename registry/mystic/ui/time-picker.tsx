"use client"

import * as React from "react"

import { useLanguage } from "@/lib/mystic-language"
import {
  countsToTwelve,
  isBetween,
  minutesOf,
  timeOf,
  timesBetween,
  timesFor,
  wordsOfTime,
} from "@/lib/mystic-times"
import { Combobox } from "@/components/mystic/combobox"
import { useFormReset, type FieldStatus } from "@/components/mystic/field"
import { ClockMark } from "@/components/mystic/marks"

type TimePickerProps = {
  /** Rests inside the field and moves up when there is something to read below it. */
  label: React.ReactNode
  /** Text, such as "14:30", whatever the language shows. Null while nothing is chosen. */
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (value: string | null) => void
  /** The first and the last time in the list. With `min` after `max` it goes over midnight. */
  min?: string
  max?: string
  /** For times that are taken. */
  isDisabled?: (time: string) => boolean
  /** How many minutes lie between two rows. Typing reaches the minutes in between. */
  step?: 5 | 10 | 15 | 20 | 30 | 60
  /** Counts the hours to 12 or to 24. Without it, as the language does. */
  hour12?: boolean
  /** A language such as "de". Without it, the one of the page. */
  locale?: string
  /** Shown while it is open and empty. */
  placeholder?: string
  /** Shown when no time fits what was typed. */
  empty?: React.ReactNode
  /** Adds a button that empties the field again, with this name. */
  clearLabel?: string
  /** One line under the field: help, or what the status means. Makes its own room. */
  message?: React.ReactNode
  status?: FieldStatus
  /** A form gets "14:30". */
  name?: string
  required?: boolean
  disabled?: boolean
  id?: string
  ref?: React.Ref<HTMLButtonElement>
  onBlur?: React.FocusEventHandler<HTMLButtonElement>
  /** Applies to the whole field, for example its width. */
  className?: string
}

/** A list of times, as in a calendar app. It is a Combobox that knows how people write a time. */
function TimePicker({
  value,
  defaultValue = null,
  onValueChange,
  min,
  max,
  isDisabled,
  step = 30,
  hour12,
  locale: givenLocale,
  placeholder = "Type a time",
  empty = "No time found",
  ref,
  ...props
}: TimePickerProps) {
  const trigger = React.useRef<HTMLButtonElement>(null)
  React.useImperativeHandle(ref, () => trigger.current!)
  const locale = useLanguage(givenLocale)
  const twelve = hour12 ?? countsToTwelve(locale)
  const [inner, setInner] = React.useState(defaultValue)
  useFormReset(trigger, () => setInner(defaultValue))
  const current = minutesOf(value === undefined ? inner : value)

  const options = React.useMemo(() => {
    const times = timesBetween(minutesOf(min), minutesOf(max), step)
    // A time that was typed gets its own row, where it belongs
    if (current !== null && !times.some((at) => at % 1440 === current)) {
      const from = times[0] ?? 0
      times.push(current < from ? current + 1440 : current)
      times.sort((one, two) => one - two)
    }
    return times.map((at) => optionOf(at % 1440, locale, twelve, isDisabled))
  }, [min, max, step, current, locale, twelve, isDisabled])

  const find = React.useCallback(
    (words: string) =>
      timesFor(words, locale, twelve)
        .filter((at) => isBetween(at, minutesOf(min), minutesOf(max)))
        .map((at) => optionOf(at, locale, twelve, isDisabled)),
    [min, max, locale, twelve, isDisabled]
  )

  return (
    <Combobox
      {...props}
      ref={trigger}
      options={options}
      find={find}
      value={current === null ? null : timeOf(current)}
      onValueChange={(next) => {
        setInner(next)
        onValueChange?.(next)
      }}
      // Nobody looks for midnight first
      startAt={min ?? "09:00"}
      placeholder={placeholder}
      empty={empty}
      mark={<ClockMark at={current} />}
    />
  )
}

const optionOf = (
  minutes: number,
  locale: string,
  twelve: boolean,
  isDisabled?: (time: string) => boolean
) => ({
  value: timeOf(minutes),
  label: wordsOfTime(minutes, locale, twelve),
  disabled: isDisabled?.(timeOf(minutes)),
})

export { TimePicker, type TimePickerProps }
