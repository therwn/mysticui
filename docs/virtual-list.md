# VirtualList

Install: `npx shadcn@latest add @mystic/virtual-list`

A list with any number of rows that all are there already. Only those that can be seen are drawn.

```tsx
import {
  VirtualList,
  type VirtualListHandle,
} from "@/components/mystic/virtual-list"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` | required | What is in it, for screen readers |
| `items` | `T[]` | required |  |
| `children` | `(item: T, index: number) => ReactNode` | required | One row. Give it padding and never a margin, because a margin is not measured |
| `itemKey` | `(item: T, index: number) => Key` | `its place` | Needed as soon as rows are added above or sorted |
| `rowHeight` | `number` | `40` | About how high a row is, in pixels. The real height is measured |
| `onEnd` | `() => void` |  | The last rows come near. For loading more |
| `ref` | `VirtualListHandle` |  | `scrollTo(index, align)` brings any row into sight. `align` is `"start"`, `"center"` or `"end"` |
| `className` | `string` |  | Give it its height here. Without it, 20rem |

## Behavior

- Worth it from a few hundred rows on. Below that a plain list is simpler, and the browser finds every word in it.
- Search in the page (Ctrl F) only finds rows that are drawn. Offer a SearchField above it.
- What a row remembers by itself, such as an open menu, is lost when it is scrolled away. Keep it in your data.
- Rows that turn out higher than expected do not push what is being read.
- It scrolls by itself and needs a height. It takes the focus, so the arrow keys and Page Down work.
- Screen readers hear how many rows there are and which one it is.

## Examples

```tsx
"use client"

import { VirtualList } from "@/components/mystic/virtual-list"

const customers = Array.from({ length: 10000 }, (_, index) => ({
  id: index + 1,
  name: `Customer ${index + 1}`,
}))

export default function VirtualListDemo() {
  return (
    <VirtualList
      label="Customers"
      items={customers}
      itemKey={(customer) => customer.id}
      rowHeight={44}
      className="h-80 max-w-md"
    >
      {(customer) => (
        <div className="flex h-11 items-center px-(--mystic-pad) text-sm/5">
          {customer.name}
        </div>
      )}
    </VirtualList>
  )
}
```
