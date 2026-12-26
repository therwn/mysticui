# InfiniteList

Install: `npx shadcn@latest add @mystic/infinite-list`

A list that gets longer before its end is reached.

```tsx
import { InfiniteList } from "@/components/mystic/infinite-list"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` | required | What is in it, for screen readers |
| `children` | `ReactNode` | required | The rows that are there, as `<li>`s with a `key` |
| `onMore` | `() => Promise<unknown>` | required | Loads the next part and adds it to your rows. The promise ends when they are there, and fails when it did not work |
| `hasMore` | `boolean` | required | False when there is nothing left |
| `ahead` | `number` | `600` | How far before the end it begins, in pixels |
| `manual` | `boolean` | `false` | Asks with a button. For a page with a footer that has to be reached |
| `end` | `ReactNode` | `"That is all"` | Below the last row, when there is nothing left |
| `loadingLabel` | `string` | `"Loading more"` |  |
| `moreLabel`, `failedLabel`, `retryLabel` | `string` | `"Show more"`, `"That did not load"`, `"Try again"` |  |

## Behavior

- It watches where it scrolls by itself: the page, or a box around it.
- `onMore` is never called twice at a time. After every load it looks again, so a tall screen is filled as well.
- The first part comes from you, before the list is shown.
- Below the rows there is always the same room, whatever it says. So nothing jumps.
- For things to look through without an aim, such as a feed. Where people look for something certain or want to come back to a place: Pagination.
- After a few thousand rows a page gets slow. VirtualList with `onEnd` does the same with rows that are not drawn.

## Examples

```tsx
"use client"

import * as React from "react"

import { InfiniteList } from "@/components/mystic/infinite-list"

export default function InfiniteListDemo() {
  const [rows, setRows] = React.useState(20)
  return (
    <InfiniteList
      label="Notes"
      hasMore={rows < 60}
      onMore={async () => {
        // Your request goes here
        await new Promise((resolve) => setTimeout(resolve, 800))
        setRows((rows) => rows + 20)
      }}
      className="max-w-md"
    >
      {Array.from({ length: rows }, (_, index) => (
        <li key={index} className="px-(--mystic-pad) py-2.5 text-sm/5">
          Note {index + 1}
        </li>
      ))}
    </InfiniteList>
  )
}
```
