# Calendar

Install: `npx shadcn@latest add @mystic/calendar`

A month to choose a day or a range from. The weeks are one tape that runs when the month changes, and a press on the name of the month steps back to all months and years.

```tsx
import { Calendar, type DateRange } from "@/components/mystic/calendar"
```

In a form use DatePicker, which holds this calendar in a field. Calendar alone is for a page where the days are the content.

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` | | What the day is for, for screen readers |
| `range` | `boolean` | `false` | Two days with everything between them |
| `value`, `defaultValue` | `string \| null`, with `range` `[string, string] \| null` | | Days are text: `"2026-12-24"`. Never a `Date` |
| `onValueChange` | `(value) => void` | | The same text. A range is reported once, when both ends are known, always in order |
| `defaultMonth` | `string` | the value, or today | Any day of the month to begin with |
| `min`, `max` | `string` | | The first and the last day that can be chosen |
| `isDisabled` | `(date: string) => boolean` | | Single days that cannot be chosen. A range never goes over one |
| `locale` | `string` | `lang` of the page | Names of months and days, and what a week begins with |
| `weekStart` | `0` to `6` | from the language | 0 is Sunday |
| `previousLabel`, `nextLabel`, `zoomLabel` | `string` | `"Previous"`, `"Next"`, `"choose month and year"` | For screen readers |
| `className` | `string` | | The width, for example. It fills what it is in |

## Behavior

- Days are text on purpose. `new Date("2026-12-24")` is another day in some time zones. To make one: `new Date(year, month - 1, day)`. To get today as text, do not cut `toISOString()`, which is the day in London.
- Compare days as text: `"2026-12-09" < "2026-12-24"` is right.
- It always shows six weeks, so its height never changes.
- Arrow keys move by a day and a week, Page Up and Page Down by a month, with Shift by a year, Home and End to the ends of the week.
- In a Card it needs no padding around it.
- It has no time, no two months side by side and no list of single days.

## Examples

```tsx
"use client"

import * as React from "react"

import { Calendar, type DateRange } from "@/components/mystic/calendar"
import { Card } from "@/components/mystic/card"

const taken = ["2027-03-12", "2027-03-13", "2027-03-24"]

export default function CalendarDemo() {
  const [stay, setStay] = React.useState<DateRange | null>([
    "2027-03-04",
    "2027-03-09",
  ])

  return (
    <Card title="Your stay" className="w-full max-w-sm">
      <Calendar
        range
        label="Your stay"
        value={stay}
        onValueChange={setStay}
        min="2027-03-02"
        isDisabled={(date) => taken.includes(date)}
      />
    </Card>
  )
}
```
