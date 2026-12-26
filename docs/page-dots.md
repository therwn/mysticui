# PageDots

Install: `npx shadcn@latest add @mystic/page-dots`

Which one of how many, as a row of dots. For a few pictures or pages that are looked through one by one.

```tsx
import { PageDots } from "@/components/mystic/page-dots"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `count` | `number` | required | How many there are |
| `value` | `number` |  | Which one is shown, counted from 0 |
| `defaultValue` | `number` | `0` |  |
| `onValueChange` | `(value: number) => void` |  | Without it, and with a `value`, the dots only show the place |
| `label` | `string` | `"Pages"` | Names the row for screen readers |
| `placeText` | `(place, count) => string` | `"2 of 5"` | Names a dot, in the language of the page |

## Behavior

- Carousel has them already. This is for something of your own: a set-up, a story, a gallery that fades.
- Seven are seen at once. With more, the row moves on below the mark, and the last ones get smaller.
- Tab stops once, and the arrow keys go from dot to dot.
- For pages of a list there is Pagination, and for a task in a fixed order Stepper: dots say nothing about what comes.
- It counts from 0, Pagination from 1.

## Examples

```tsx
"use client"

import * as React from "react"

import { PageDots } from "@/components/mystic/page-dots"

const tips = [
  "Drag a file onto a folder to move it.",
  "Press the name of a file to change it.",
  "Everything you delete stays for thirty days.",
]

/** Three short tips, one at a time. */
export default function PageDotsDemo() {
  const [tip, setTip] = React.useState(0)
  return (
    <div className="grid w-full max-w-sm justify-items-center gap-3 text-center text-sm/5">
      <p key={tip} className="mystic-swap-in" aria-live="polite">
        {tips[tip]}
      </p>
      <PageDots
        label="Tips"
        count={tips.length}
        value={tip}
        onValueChange={setTip}
      />
    </div>
  )
}
```
