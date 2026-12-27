# DatePicker

Install: `npx shadcn@latest add @mystic/date-picker`

Date and date range field with a calendar. The field grows into its calendar and back, and a day can simply be typed.

```tsx
import { DatePicker } from "@/components/mystic/date-picker"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `ReactNode` | required | Rests inside the field, moves up when a day is chosen |
| `range` | `boolean` | `false` | Two days with everything between them, in one field |
| `value`, `defaultValue` | `string \| null`, with `range` `[string, string] \| null` | `null` | Days are text: `"2026-12-24"`. Never a `Date` |
| `onValueChange` | `(value \| null) => void` | | Gets the text, not an event. `null` only comes from the clear button |
| `min`, `max`, `isDisabled`, `locale`, `weekStart` | | | As in Calendar |
| `format` | `Intl.DateTimeFormatOptions` | day, month, year | How the day reads in the closed field. In a narrow one: `{ day: "numeric", month: "short" }` |
| `placeholder` | `string` | an example in the language | Shown while it is open and empty |
| `clearLabel` | `string` | | Adds a button that empties the field. This is its name: "Clear date" |
| `message` | `ReactNode` | | One line below. Empty takes no space |
| `status` | `"idle" \| "loading" \| "success" \| "error"` | `"idle"` | You own it. While `"loading"`, it does not open |
| `name`, `required`, `disabled`, `onBlur` | | | A form gets `"2026-12-24"`. A range sends two values under the same name: `formData.getAll(name)` |
| `ref`, `id` | `Ref<HTMLButtonElement>`, `string` | | The closed field |
| `className` | `string` | | Goes to the whole field. Use it for width and grid placement only |

## Behavior

- It is one component. There is no Popover with a Calendar inside to build, and no `selected` or `mode`.
- For a start and an end, use one field with `range`, not two fields.
- A range may start and end on the same day. If it needs a night, check that yourself.
- Typing opens it: "24.12.2026", "24.12", "5 march 2027" or "2026-12-24", in the order that is usual in the language. Enter takes it. What cannot be read shakes the field, and the text stays.
- A day beside `min`, `max` or `isDisabled` cannot be typed either.
- Escape first lets go of half a range or of what was typed, then closes.
- The calendar needs 280px. In a narrower field it grows wider than the field, over what is beside it.
- For a birthday, set `max` to today. The years are two presses away, and typing is faster still.
- Errors, focus on submit and React Hook Form work exactly as in Select.
- For a time of day, use TimePicker. For a month without a day, use Select.

## Examples

```tsx
"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import { DatePicker } from "@/components/mystic/date-picker"

export default function DatePickerDemo() {
  const [error, setError] = React.useState("")

  return (
    <form
      noValidate
      className="grid w-full max-w-md gap-(--mystic-gap)"
      onSubmit={(event) => {
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        // Text such as "2027-03-04"
        const [from, to] = data.getAll("stay")
        setError(from && to ? "" : "Choose the days of your stay.")
      }}
    >
      <DatePicker
        range
        name="stay"
        label="Your stay"
        min="2027-01-01"
        clearLabel="Clear days"
        status={error ? "error" : "idle"}
        message={error || "Type the days, or choose them."}
        onValueChange={() => setError("")}
      />
      <Button type="submit" fullWidth>
        Check availability
      </Button>
    </form>
  )
}
```
