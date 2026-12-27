# DurationField

Install: `npx shadcn@latest add @mystic/duration-field`

Field for a length of time, such as 1 h 30 min. Hours and minutes stand side by side, and the value is one number of minutes.

```tsx
import { DurationField } from "@/components/mystic/duration-field"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `ReactNode` | required | Rests inside the field and moves up |
| `value`, `defaultValue` | `number \| null` | `null` | In minutes, whatever is shown |
| `onValueChange` | `(value: number \| null) => void` |  | `null` when it was emptied |
| `units` | `("day" \| "hour" \| "minute")[]` | `["hour", "minute"]` | From the largest to the smallest |
| `step` | `number` | `5` | What the arrow keys add to the minutes. An hour or a day goes by one |
| `min`, `max` | `number` | `0, none` | In minutes. What is typed is brought there when the field is left |
| `locale` | `string` | `of the page` | The language of the units |
| `message` | `ReactNode` |  | One line below the field. It makes its own room |
| `status` | `"idle" \| "loading" \| "success" \| "error"` | `"idle"` | The Form around it can set it too |
| `name` | `string` |  | A form gets the minutes |
| `required`, `disabled`, `readOnly` | `boolean` | `false` |  |

## Behavior

- For a time of day, such as 14:30, there is TimePicker.
- 90 minutes turn into 1 hour and 30 minutes when the field is left.
- "1:30", "1h 30", "1.5 h" and "90 min" can be pasted.
- After two digits it goes on to the next unit. A colon, a space or a comma do that too, and Backspace goes back.
- `durationText(90, "en")` from `lib/mystic-durations.ts` writes "1 hr 30 min" in any language, for a table or a card.

## Examples

```tsx
"use client"

import * as React from "react"

import { DurationField } from "@/components/mystic/duration-field"

export default function DurationFieldDemo() {
  const [minutes, setMinutes] = React.useState<number | null>(45)

  return (
    <DurationField
      label="Length of the meeting"
      value={minutes}
      onValueChange={setMinutes}
      min={5}
      max={480}
      className="w-full max-w-xs"
    />
  )
}
```
