# SortableList

Install: `npx shadcn@latest add @mystic/sortable-list`

Drag-and-drop list with keyboard support. One is lifted, the others make room while it is on its way, and a hollow shows where it will fall.

```tsx
import { SortableList } from "@/components/mystic/sortable-list"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` | required | Names the list for screen readers |
| `items` | `{ id: string, … }[]` | required | In the order they are shown. The `id` belongs to the item, never to its place |
| `onItemsChange` | `(items) => void` | required | Called once, when a row has been let go somewhere else. Gives all items in the new order |
| `children` | `(item, index) => ReactNode` | required | A function: what stands in a row, after its handle |
| `nameOf` | `(item) => string` | required | The name of one item in plain text, for its handle and for screen readers |
| `disabled` | `boolean` | `false` | |
| `texts` | `{ handle, lifted, moved, dropped, cancelled }` | English | What screen readers hear, as functions. Only for another language |
| `className` | `string` | | |

`moveItem(items, from, to)` gives the same items with one of them somewhere else, for "Move to top" in a menu.

## Behavior

- You hold the items. Set the new order in `onItemsChange` at once, and save it after that. If saving fails, set the old order again: the rows glide back.
- There is no library for dragging behind it. Do not add `dnd-kit` or `framer-motion` for a list like this.
- Every row is a plate of its own. Put the list on the page or into a Card, without another border around the rows.
- With a mouse the whole row can be dragged, except for buttons, links and fields in it. On touch only the handle does, because the row scrolls the page.
- Without dragging: one press on the handle lifts the row, a press on another row puts it in that place. A press on itself, or beside the list, takes it back. While a row is lifted this way, a press does not reach the buttons in the rows.
- With the keyboard: Space or Enter on the handle lifts the row, the arrow keys move it, Space or Enter puts it down, Escape takes it back.
- Rows can have different heights. At the edge of the window, or of what scrolls around the list, it goes on by itself.
- Added and removed rows find their place by themselves too: only change `items`.
- It is one list in one direction. For cards that go from column to column, and for a grid, it is not made.
- An order that nobody would change by hand, such as by date, is a `sort` on a Table.

## Examples

```tsx
"use client"

import * as React from "react"

import { Badge } from "@/components/mystic/badge"
import { Card } from "@/components/mystic/card"
import { SortableList } from "@/components/mystic/sortable-list"
import { toast } from "@/components/mystic/toast"

const start = [
  { id: "roof", name: "Fix the roof", due: "This week" },
  { id: "paint", name: "Paint the hall", due: "April" },
  { id: "garden", name: "Plant the garden", due: "May" },
  { id: "lights", name: "Change the lights", due: "June" },
]

/** What comes first is on top. The order is there at once, and goes back if it cannot be saved. */
export default function SortableListDemo({
  onSave = async () => {},
}: {
  onSave?: (ids: string[]) => Promise<void>
}) {
  const [tasks, setTasks] = React.useState(start)

  return (
    <Card title="What comes first?" className="w-full max-w-md">
      <SortableList
        label="Tasks"
        items={tasks}
        nameOf={(task) => task.name}
        onItemsChange={async (next) => {
          setTasks(next)
          try {
            await onSave(next.map((task) => task.id))
          } catch {
            setTasks(tasks)
            toast.error("Couldn’t save the order")
          }
        }}
      >
        {(task) => (
          <span className="flex items-center justify-between gap-3">
            <span className="truncate font-medium">{task.name}</span>
            <Badge>{task.due}</Badge>
          </span>
        )}
      </SortableList>
    </Card>
  )
}
```
