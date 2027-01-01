# Slider

Install: `npx shadcn@latest add @mystic/slider`

Slider for one value or a range. The label, the value and a message are built in. Renders native `<input type="range">` elements through Base UI.

```tsx
import { Slider, type SliderRange } from "@/components/mystic/slider"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `ReactNode` | required | What is being set. The value stands across from it |
| `value`, `defaultValue` | `number` or `[from, to]` | `min` | A pair makes it a range with two thumbs. Decide once: it does not switch between the two |
| `onValueChange` | `(value) => void` | | Called for every step while dragging. Gets what you passed in: a number or a pair, not an array for one value |
| `onValueCommitted` | `(value) => void` | | Called once, when it is let go or after a key. Save or search here |
| `min`, `max`, `step` | `number` | `0`, `100`, `1` | |
| `origin` | `number` | | Where the fill begins, for a value that goes to both sides: `min={-100} max={100} origin={0}`. Not for a range |
| `format` | `Intl.NumberFormatOptions` or `(value: number) => string` | | How the value reads. Options such as `{ style: "currency", currency: "EUR" }`, or your own words: `(count) => `${count} people``. In a range it is used for both ends. A word there reads twice, "0 years – 30 years", so put it in the label: "Experience in years" |
| `locale` | `string` | `lang` of the page | The language of the numbers |
| `message` | `ReactNode` | | One line below: help, or what the value means. Empty takes no space |
| `thumbLabels` | `[string, string]` | `["From", "To"]` | Names of the two thumbs of a range for screen readers. Pass them in the language of the page |
| `name` | `string` | | Submitted with the form. A range submits two values under the same name |
| `disabled` | `boolean` | `false` | Fades it |
| `className` | `string` | | Goes to the whole row. In a card or a window: `className="px-(--mystic-indent)"` |

## Behavior

- A press on the track sends the thumb there on the spring. While dragging, the thumb is exactly under the finger, also between two steps. Let go, it settles on its step. The fill always ends at the thumb.
- Limits of your own work: if you put a smaller value into state than `onValueChange` gave you, the thumb stays there.
- Arrow keys move by one `step`, Page Up and Page Down by about a tenth of the range, Home and End to the ends.
- In a range the thumbs do not pass each other. The one that is moved pushes the other.
- It fills its container and has no side padding. In a card, a dialog or a drawer, `className="px-(--mystic-indent)"` lines its label up with the title.
- Use it where about right is enough: a price range, a volume, a team size. For an exact number, use Input with `inputMode="numeric"`.
- For a pair in state, give the type: `React.useState<SliderRange>([200, 800])`. Without it TypeScript sees `number[]`.
- There is no `status`. A slider cannot be wrong, only its meaning can: say that in `message`.
- In a Drawer, dragging it does not pull the drawer.
- From right to left, `dir="rtl"` alone is not enough. Also wrap it in `<DirectionProvider direction="rtl">` from `@base-ui/react/direction-provider`, or dragging and the arrow keys run the wrong way.

## Examples

```tsx
"use client"

import * as React from "react"

import { Slider, type SliderRange } from "@/components/mystic/slider"

export default function SliderDemo() {
  const [seats, setSeats] = React.useState(12)
  const [price, setPrice] = React.useState<SliderRange>([200, 800])

  return (
    <div className="grid w-full max-w-md gap-(--mystic-gap)">
      <Slider
        label="Team size"
        min={1}
        max={50}
        value={seats}
        onValueChange={setSeats}
        format={(count) => (count === 1 ? "1 person" : `${count} people`)}
        message={seats > 25 ? "More than 25 needs the Company plan." : undefined}
      />
      <Slider
        label="Price"
        max={2000}
        step={50}
        value={price}
        onValueChange={setPrice}
        format={{ style: "currency", currency: "EUR", maximumFractionDigits: 0 }}
        thumbLabels={["Lowest price", "Highest price"]}
      />
    </div>
  )
}
```
