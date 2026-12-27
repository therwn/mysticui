# Countdown

Install: `npx shadcn@latest add @mystic/countdown`

Countdown to a point in time. Every second rolls away.

```tsx
import { Countdown } from "@/components/mystic/countdown"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `until` | `string \| number \| Date` | required | The moment itself, not how many seconds are left |
| `units` | `("days" \| "hours" \| "minutes" \| "seconds")[]` | all four | The first one takes all that is above it: without days, it says 52 hours |
| `variant` | `"boxes" \| "line"` | `"boxes"` | `"line"` is 02:14:09, in the size of the text around it |
| `onEnd` | `() => void` |  | Once, at zero. Also when the moment has passed already |
| `locale` | `string` | `lang` of the page | The names below the boxes |
| `className` | `string` |  |  |

## Behavior

- It looks at the clock every time, so it is right after the computer has slept. Do not count a state down yourself.
- For "in twelve seconds", hold the moment in a state: `setUntil(Date.now() + 12_000)`. `until={Date.now() + 12_000}` starts again with every render.
- At zero it stays at 00. Show what is now true instead, from `onEnd`.
- A server draws the room for it without numbers, so nothing moves when they come.
- A screen reader reads it when somebody goes to it, not every second.
- Only for a moment that is real. A countdown that starts again for everybody is a lie.

## Examples

```tsx
"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import { Countdown } from "@/components/mystic/countdown"

/** A code can be sent again after half a minute. The moment is held, not the seconds. */
export default function CountdownDemo() {
  const [until, setUntil] = React.useState<number | null>(null)

  return (
    <Button
      variant="secondary"
      disabled={until !== null}
      onClick={() => setUntil(Date.now() + 30_000)}
      className="min-w-48"
    >
      {until ? (
        <span className="inline-flex gap-1">
          Send again in
          <Countdown
            variant="line"
            units={["minutes", "seconds"]}
            until={until}
            onEnd={() => setUntil(null)}
          />
        </span>
      ) : (
        "Send the code again"
      )}
    </Button>
  )
}
```
