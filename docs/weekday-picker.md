# WeekdayPicker

Install: `npx shadcn@latest add @mystic/weekday-picker`

The days of a week that something repeats on. Days beside each other melt into one stretch.

```tsx
import { WeekdayPicker, type Weekday } from "@/components/mystic/weekday-picker"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` | required | Such as "Repeat on" |
| `value`, `defaultValue` | `Weekday[]` | `[]` | `"mon"`, `"tue"`, `"wed"`, `"thu"`, `"fri"`, `"sat"`, `"sun"` |
| `onValueChange` | `(days: Weekday[]) => void` |  | Always from Monday to Sunday, whatever was pressed first |
| `off` | `Weekday[]` |  | Days that cannot be chosen |
| `locale` | `string` | `lang` of the page | The names, and the day a week begins on |
| `message`, `status` | `ReactNode`, `"idle" \| "error"` |  | One line below |
| `name` | `string` |  | A form gets every day under this name: `data.getAll("days")` |
| `required` | `boolean` | `false` | At least one day |
| `disabled`, `className` |  |  | `className` applies to the whole field |

## Behavior

- The days are text, not numbers: there is no doubt whether a week begins at 0 or 1.
- Do not sort or translate them yourself. The first day and the names follow the language, and a screen reader gets the full name.
- One day only, such as the day a week begins on: Select. A day in the calendar: DatePicker.
- For "every weekday" set the `value` from a button beside it. There is no preset built in.

## Examples

```tsx
"use client"

import * as React from "react"

import {
  WeekdayPicker,
  type Weekday,
} from "@/components/mystic/weekday-picker"

/** The days a reminder comes on. */
export default function WeekdayPickerDemo() {
  const [days, setDays] = React.useState<Weekday[]>(["mon", "wed", "fri"])

  return (
    <WeekdayPicker
      label="Remind me on"
      name="days"
      required
      value={days}
      onValueChange={setDays}
      message={
        days.length === 7
          ? "Every day at 9:00."
          : "At 9:00 on each of these days."
      }
      className="w-full max-w-sm"
    />
  )
}
```
