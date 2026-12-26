# NumberField

Install: `npx shadcn@latest add @mystic/number-field`

Takes an exact number, typed or counted with two buttons. It lines up with Input: the same height, label, message and states. The digits that change roll over.

```tsx
import { NumberField } from "@/components/mystic/number-field"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `ReactNode` | required | Rests inside the field, moves up when there is a number |
| `value`, `defaultValue` | `number \| null` | `null` | A number, not text. `null` is an empty field |
| `onValueChange` | `(value: number \| null) => void` | | Gets the number, not an event |
| `min`, `max` | `number` | | A typed number is moved to the nearest one that is allowed when the field is left |
| `step` | `number` | `1` | What one press adds. With Shift ten times that |
| `format` | `Intl.NumberFormatOptions` | | `{ style: "currency", currency: "USD" }`, `{ style: "unit", unit: "kilogram" }`, `{ style: "percent" }` |
| `locale` | `string` | the `lang` of the page | |
| `increaseLabel`, `decreaseLabel` | `string` | `"Increase"`, `"Decrease"` | The names of the buttons, in the language of the page |
| `message`, `status` | | | As in Input |
| `placeholder` | `string` | | Shown in the focused, empty field |
| `name`, `required`, `disabled`, `readOnly`, `onBlur`, `ref`, `id` | | | As in Input. The plain number is submitted, `1200` and not `$1,200` |
| `className` | `string` | | Goes to the whole field. Use it for width only |

## Behavior

- Units, currencies and signs come from `format`. Do not put them beside the field or into the label. They are part of what is shown, and can be left out while typing.
- With `style: "percent"` the value is a fraction: `0.2` is shown as 20%. Use `step={0.01}`.
- For whole numbers of money: `maximumFractionDigits: 0`.
- Holding a button goes on counting. At `min` or `max` that button is off, and the arrow keys knock against the end.
- Arrow up and down change the number, with Shift by ten steps. Home and End go to `min` and `max`, if they are given.
- For amounts and measures. A phone number, a postcode, a year or the number of a card is text made of digits: Input with `inputMode="numeric"`. A code that was sent: CodeField.
- About right is good enough, such as a price range: Slider.
- At least 180px wide.

## Examples

```tsx
"use client"

import * as React from "react"

import { NumberField } from "@/components/mystic/number-field"

export default function NumberFieldDemo() {
  const [seats, setSeats] = React.useState<number | null>(5)

  return (
    <div className="grid w-full max-w-md gap-(--mystic-gap)">
      <NumberField
        label="Seats"
        value={seats}
        onValueChange={setSeats}
        min={1}
        max={50}
        status={seats === null ? "error" : "idle"}
        message={seats === null ? "Enter how many people." : "Up to 50."}
      />
      <NumberField
        label="Budget"
        defaultValue={1200}
        min={0}
        step={50}
        format={{
          style: "currency",
          currency: "USD",
          maximumFractionDigits: 0,
        }}
      />
    </div>
  )
}
```
