# Progress

Install: `npx shadcn@latest add @mystic/progress`

Progress indicator in three styles. It comes in three shapes with the same props: a thin line, a row of its own for an upload, and a small square of stones that pile up. When the task is done, a check is drawn.

```tsx
import { Progress } from "@/components/mystic/progress"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `ReactNode` | required | What is being done: "Uploading files" |
| `value` | `number \| null` | required | How far it is. `null` while nobody can tell |
| `max` | `number` | `100` | The value at which it is done |
| `format` | `(value: number, max: number) => string` | | Your own words instead of the percentage: `(value, max) => `${value} of ${max} files`` |
| `locale` | `string` | `lang` of the page | The language of the percentage |
| `shape` | `"line" \| "upload" \| "stones"` | `"line"` | What it is drawn with. See below |
| `status` | `"idle" \| "success" \| "error"` | `"idle"` | You own it. `"success"` fills it. `"error"` keeps it where it stopped |
| `message` | `ReactNode` | | One line below: what is happening now, or what went wrong and what to do. In `"upload"` it takes the place of the `format` words. Announced to screen readers |
| `className` | `string` | | Goes to the whole row. In a card or a window: `className="px-(--mystic-indent)"` |

## Which shape

- `"line"`: for any task, and where there is little height, such as a table, a toolbar or a dense card. 6px high.
- `"upload"`: something of the person is on its way up: a file, a photo, a backup. A row 48px high, like a field. A plate with a ring and an arrow grows along the row, under the label. The ring fills with it, and the arrow rises for as long as new values come, so a hanging upload can be seen. Not for a download or anything else that does not go up: the arrow would be wrong. Do not put it on a surface of its own, it has one.
- `"stones"`: where words matter as much, such as one file in a list. A 36px square with the label, the value and the message beside it. The stones that have piled up draw the check or the exclamation mark themselves, so the value stays in its place. Give it a `message`, or the words look lost beside the square. In a list, use it for all rows.

One shape for one kind of task. Do not mix them on a screen.

## Behavior

- Reaching `max` does not make it a success by itself. Set `status="success"` when the task has really finished.
- Pass every value as it comes. The way there is animated, and so are the digits, which roll over. Do not animate the number yourself. A value every half second looks best, one every few milliseconds works too.
- `value` and `status` belong together: pass the last value and `"success"` in one update.
- The bar does not hop from value to value. It learns how often they come and flows on at that speed, so it is a little behind the last value and catches up when the values stop. Do not smooth or delay them yourself.
- The height stays the same from start to end if what is written does. `"upload"` is always 48px high as long as an error fits on one line, about 40 characters. For `"line"`, give a `message` from the start or none at all: one that comes at the end makes its own room and moves what is below.
- With reduced motion, everything is simply at its new place.
- On an error the bar stays where it stopped and all of it turns red in place, with the same plain fade as every other state color. Do not add a motion to it.
- On an error, keep the last `value` and say what is missing in `message`: "The connection broke. 14 files are left." The button that started the task stands below it and now says "Try again".
- While the task runs, that button is `disabled` with `focusableWhenDisabled`, not `loading`: Progress already shows it. If both are in one card, show Progress from the start at `0`, or it pushes the button down when it appears.
- Do not put changing numbers into `message`. It is read out each time it changes. The value itself is not.
- For a task of a few seconds, `status="loading"` on the button is enough. For one that goes on while the person does something else, use `toast.promise`.
- It is not a meter. For how full something is, such as storage, say it in words or draw it from the tokens.

## Examples

```tsx
"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import { Progress } from "@/components/mystic/progress"

const total = 40

/** Counts up by itself here. Set `done` from your own upload instead. */
export default function ProgressDemo() {
  const [done, setDone] = React.useState(0)
  const [running, setRunning] = React.useState(false)
  const finished = done === total

  React.useEffect(() => {
    if (!running || finished) return
    const timer = setInterval(
      () => setDone((now) => Math.min(now + 5, total)),
      500
    )
    return () => clearInterval(timer)
  }, [running, finished])

  return (
    <div className="grid w-full max-w-md justify-items-start gap-4">
      <Progress
        className="w-full"
        shape="upload"
        label={finished ? "Files uploaded" : "Uploading files"}
        value={done}
        max={total}
        format={(value, max) => `${value} of ${max} files`}
        status={finished ? "success" : "idle"}
      />
      <Button
        size="sm"
        variant="secondary"
        disabled={running && !finished}
        focusableWhenDisabled
        onClick={() => {
          setDone(0)
          setRunning(true)
        }}
      >
        {finished ? "Upload again" : "Upload"}
      </Button>
    </div>
  )
}
```
