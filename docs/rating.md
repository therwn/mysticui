# Rating

Install: `npx shadcn@latest add @mystic/rating`

Stars that fill up to the pointer, one after the other. `Stars` shows a rating that is only read.

```tsx
import { Rating, Stars } from "@/components/mystic/rating"
```

## Rating

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `ReactNode` | required | The question, above the stars |
| `value`, `defaultValue` | `number \| null` | `null` | From 1. `null` means nobody has said anything yet, not zero |
| `onValueChange` | `(value: number \| null) => void` | | |
| `count` | `number` | `5` | |
| `words` | `string[]` | | A word for each star, from the lowest: `["Poor", "Fair", "Good", "Great", "Perfect"]`. It stands beside them, and its place is there from the start |
| `starLabel` | `(stars) => string` | "3 stars" | For screen readers where there are no `words`. Give it in another language |
| `message`, `status` | as in RadioGroup | | |
| `name`, `required`, `disabled`, `id`, `ref`, `onBlur` | | | The form gets the number. The `ref` is an input, for `focus()` |
| `className` | `string` | | |

## Stars

| Prop | Type | Default | Notes |
|---|---|---|---|
| `value` | `number` | required | Any number, such as `4.3`. Parts of a star are drawn as they are |
| `count` | `number` | `5` | |
| `size` | `"sm" \| "md"` | `"sm"` | 16px beside a line of text, 20px beside a title |
| `showValue` | `boolean` | `false` | Writes "4.3" beside them, in the language of the page |
| `label` | `string` | "4.3 out of 5 stars" | What is read out |

## Behavior

- It is a radio group: the arrow keys choose, and a form sends it. Do not build it from buttons.
- Pressing the chosen star once more takes it back, and gives `null`. With `required` it stays.
- Whole stars only. For an exact number use a Slider or a NumberField.
- The stars have the color of the text. Do not make them yellow.
- To show an average use `Stars`, never a disabled Rating. Beside an average, write how many people it is from.
- In a Card or among fields it takes `className="px-(--mystic-pad)"`, like Checkbox.
- `status="error"` belongs to a question that has to be answered. Write what is missing into `message`.

## Examples

```tsx
"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import { Card } from "@/components/mystic/card"
import { Rating } from "@/components/mystic/rating"
import { Textarea } from "@/components/mystic/textarea"

const words = ["Poor", "Fair", "Good", "Great", "Perfect"]

/** A review. The stars have to be there, the text does not. */
export default function RatingDemo({
  onSend = () => {},
}: {
  onSend?: (review: { stars: number; text: string }) => void
}) {
  const [stars, setStars] = React.useState<number | null>(null)
  const [missing, setMissing] = React.useState(false)

  return (
    <Card title="Review your stay" className="w-full max-w-md">
      <form
        noValidate
        className="grid gap-(--mystic-gap)"
        onSubmit={(event) => {
          event.preventDefault()
          if (!stars) return setMissing(true)
          const text = String(new FormData(event.currentTarget).get("text"))
          onSend({ stars, text })
        }}
      >
        <Rating
          label="How was it?"
          className="px-(--mystic-pad)"
          words={words}
          value={stars}
          onValueChange={(stars) => {
            setStars(stars)
            setMissing(false)
          }}
          status={missing ? "error" : "idle"}
          message={missing ? "Choose how many stars." : undefined}
        />
        <Textarea label="What should others know?" name="text" />
        <Button type="submit" fullWidth>
          Post review
        </Button>
      </form>
    </Card>
  )
}
```
