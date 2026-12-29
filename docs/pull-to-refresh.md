# PullToRefresh

Install: `npx shadcn@latest add @mystic/pull-to-refresh`

Pull to refresh for touch screens.

```tsx
import { PullToRefresh } from "@/components/mystic/pull-to-refresh"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `children` | `ReactNode` | required | What is pulled, usually the list itself |
| `onRefresh` | `() => Promise<unknown>` | required | Gets what is new. The promise ends when it is there, and fails when it did not work |
| `mouse` | `boolean` | `false` | Pulls with a mouse too. Only for a preview |
| `disabled` | `boolean` | `false` |  |
| `loadingLabel`, `doneLabel`, `failedLabel` | `string` | `"Getting what is new"`, `"Up to date"`, `"Could not get what is new"` | Heard by screen readers |

## Behavior

- Nobody can see that this is possible, and it does not exist with a mouse or a keyboard. So there is always a button that does the same, in the head of the list.
- It begins only at the top of the page, or of the box in which it lies. Everywhere else the finger scrolls.
- The page gives way less and less. When the ring is full, letting go is enough, and before that it goes back. A second finger takes it back too.
- Browsers on phones have their own pull to refresh, which loads the page anew. Put `overscroll-behavior-y: contain` on `<html>` where this one is used.
- It is for lists that change while people look away. What changes while they look comes by itself.

## Examples

```tsx
"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import { PullToRefresh } from "@/components/mystic/pull-to-refresh"
import { RetryIcon } from "@/components/mystic/icons"

export default function PullToRefreshDemo() {
  const [rows, setRows] = React.useState(["Paid.", "Lunch at one."])

  async function refresh() {
    // Your request goes here
    await new Promise((resolve) => setTimeout(resolve, 1200))
    setRows((rows) => ["The pier is open again.", ...rows])
  }

  return (
    <PullToRefresh onRefresh={refresh} className="w-full max-w-sm">
      <Button icon={<RetryIcon />} onClick={refresh}>
        Refresh
      </Button>
      <ul className="pt-3 text-sm/5">
        {rows.map((row, index) => (
          <li key={rows.length - index} className="py-2.5">
            {row}
          </li>
        ))}
      </ul>
    </PullToRefresh>
  )
}
```
