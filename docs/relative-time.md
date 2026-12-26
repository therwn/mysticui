# RelativeTime

Install: `npx shadcn@latest add @mystic/relative-time`

How long ago something was, or how long until it is. It goes on by itself, exactly when its words change.

```tsx
import { RelativeTime } from "@/components/mystic/relative-time"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `at` | `string \| number \| Date` | required | The moment, with its time zone: `"2026-12-24T18:30:00Z"` |
| `dateAfter` | `number` | `7` | From this many days on, it says the date. `Infinity` never does |
| `length` | `"long" \| "short" \| "narrow"` | `"long"` | "2 minutes ago", "2 min. ago", "2m ago" |
| `locale` | `string` | `lang` of the page |  |
| `className` | `string` |  | It has the size and the color of the text around it |

## Behavior

- It draws a `<time>` with the exact moment in it, which also shows when the pointer rests on it.
- No `setInterval` and no `date-fns`. It waits until the next change: a minute, an hour or midnight.
- "Yesterday" is about the day, not about 24 hours.
- A server does not know the time of who reads the page. It writes the date, and the browser changes that into the words. There is no hydration warning, and nothing to wrap in `useEffect`.
- Where the exact time matters, such as a flight or an invoice, write the date and the time.

## Examples

```tsx
"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import { RelativeTime } from "@/components/mystic/relative-time"

/** When something was saved. It goes on by itself. */
export default function RelativeTimeDemo() {
  const [saved, setSaved] = React.useState("2026-01-15T09:30:00Z")

  return (
    <div className="flex items-center gap-4 text-sm/5">
      <Button onClick={() => setSaved(new Date().toISOString())}>Save</Button>
      <p className="text-mystic-mute">
        Saved <RelativeTime at={saved} />
      </p>
    </div>
  )
}
```
