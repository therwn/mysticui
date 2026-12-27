# TimePicker

Install: `npx shadcn@latest add @mystic/time-picker`

Time field with a list of times. The field opens into a list of times, as in a calendar app, and one press takes one. Any other minute is typed into the same field.

```tsx
import { TimePicker } from "@/components/mystic/time-picker"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `ReactNode` | required | Rests inside the field, moves up when a time is chosen |
| `value`, `defaultValue` | `string \| null` | `null` | Text on 24 hours: `"14:30"`, whatever the language shows. Never a `Date` |
| `onValueChange` | `(value \| null) => void` | | Gets the text, not an event. `null` only comes from the clear button |
| `min`, `max` | `string` | the whole day | Only the times in between are in the list. `min="22:00" max="06:00"` goes over midnight |
| `isDisabled` | `(time) => boolean` | | For times that are taken. Called with `"14:30"` |
| `step` | `5 \| 10 \| 15 \| 20 \| 30 \| 60` | `30` | How many minutes lie between two rows. Typing reaches the ones in between |
| `hour12` | `boolean` | as in the language | |
| `locale` | `string` | the language of the page | |
| `placeholder` | `string` | `"Type a time"` | Shown while it is open and empty. Always pass it in the language of the page |
| `empty` | `ReactNode` | `"No time found"` | Shown when no time fits what was typed. Always pass it in the language of the page |
| `clearLabel` | `string` | | Adds a button that empties the field. This is its name: "Clear time" |
| `message`, `status` | as in Input | | You own the status. While `"loading"`, it does not open |
| `name`, `required`, `disabled`, `onBlur` | | | A form gets `"14:30"` |
| `ref`, `id` | `Ref<HTMLButtonElement>`, `string` | | The closed field |
| `className` | `string` | | Goes to the whole field. Use it for width and grid placement only |

## Behavior

- It is one component, built on Combobox. There are no columns for hours, minutes and AM or PM, and no Popover to build.
- One press is one complete time, so `onValueChange` comes once and the list closes.
- The list opens where the chosen time is. While nothing is chosen, it begins at `min`, or at 9:00 when the whole day is open.
- Typing offers what fits: "9" the quarters of that hour, "94" 9:40 and 9:45, "933" that minute, each before noon and after it where hours are counted to 12. "2:30 pm" and "14.30" work too. Enter takes the marked one. A time that was typed gets its own row in the list.
- Arrow keys, Enter, Escape and Tab work as in Combobox. On touch the list opens without the keyboard, and a tap on the field brings it up.
- Typing reaches every minute. To allow only every 15 minutes, pass `isDisabled` as well as `step`.
- For a day and a time, put a DatePicker and a TimePicker beside each other, and join the two texts: `` `${day}T${time}` ``.
- A time has no time zone. If people in several places read it, say which one in `message`.
- For a few fixed times, such as four free appointments, use RadioGroup or ToggleGroup. For how long something takes, use NumberField with a unit.

## Examples

```tsx
"use client"

import * as React from "react"

import { DatePicker } from "@/components/mystic/date-picker"
import { TimePicker } from "@/components/mystic/time-picker"

/** A day and a time beside each other. Together they are "2027-03-04T14:30". */
export default function TimePickerDemo({
  taken = ["10:00", "10:15", "14:30"],
  onChoose = () => {},
}: {
  taken?: string[]
  onChoose?: (at: string) => void
}) {
  const [day, setDay] = React.useState<string | null>(null)
  const [time, setTime] = React.useState<string | null>(null)

  function choose(day: string | null, time: string | null) {
    setDay(day)
    setTime(time)
    if (day && time) onChoose(`${day}T${time}`)
  }

  return (
    <div className="grid w-full max-w-md gap-(--mystic-gap) sm:grid-cols-2">
      <DatePicker
        label="Day"
        min="2027-01-01"
        value={day}
        onValueChange={(day) => choose(day, time)}
      />
      <TimePicker
        label="Time"
        min="08:00"
        max="17:45"
        step={15}
        isDisabled={(time) => taken.includes(time)}
        value={time}
        onValueChange={(time) => choose(day, time)}
      />
    </div>
  )
}
```
