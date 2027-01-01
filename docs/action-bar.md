# ActionBar

Install: `npx shadcn@latest add @mystic/action-bar`

Bar with actions for the selected items. The number rolls, and with nothing selected the bar goes back down.

```tsx
import { ActionBar } from "@/components/mystic/action-bar"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `count` | `number` | required | How many are selected. The bar is there from one on. Render it always, not only while something is selected, or it cannot leave |
| `onClear` | `() => void` | required | Takes the selection back. The cross in the bar and Escape call it |
| `children` | `ReactNode` | required | Up to four `<Button size="sm" variant="ghost">`, the one that deletes with `variant="danger"` at the end |
| `position` | `"window" \| "container"` | `"window"` | `"container"` lies at the bottom of the nearest element with a position, for a list in a box of its own |
| `countText` | `(count) => string` | `"3 selected"` | |
| `label`, `clearLabel` | `string` | English | For screen readers, in another language |
| `className` | `string` | | Goes to the bar |

## Behavior

- Put it right after the list it belongs to, whatever its `position` is. It is shown at the bottom, but Tab reaches it right after the list and goes on from there to the rest of the page.
- You hold the selection. After an action has run, empty it: the bar leaves by itself. While it leaves, it still says what it said.
- If the button that was pressed goes away with the bar, the focus goes back to where it was in the list. If that row is gone too, it goes to the first control of the list.
- With less than 448px of room, a button with an `icon` shows only that. Its words stay its name for screen readers, so always give both.
- Escape empties the selection, but not while a menu or a dialog is open, and not in a text field.
- It covers what is behind it. Give the list `pb-20` while the bar is there, or the last row stays under it. With `position="container"` the box needs `relative`.
- Toasts move up above it by themselves.
- What can be undone happens at once, with Undo in a toast. What cannot asks first with a Dialog.
- A Table has the same in its head: pass its `actions` there and no ActionBar. Use the bar for lists, cards and pictures, and for a table that is much higher than the window.
- With one row there is no need for it: put the actions into a Menu on the row.

## Examples

```tsx
"use client"

import * as React from "react"

import { ActionBar } from "@/components/mystic/action-bar"
import { Button } from "@/components/mystic/button"
import { Card } from "@/components/mystic/card"
import { CheckboxGroup } from "@/components/mystic/checkbox"
import { DownloadIcon, TrashIcon } from "@/components/mystic/icons"
import { toast } from "@/components/mystic/toast"

const files = [
  { value: "plan", label: "Floor plan.pdf", description: "2.4 MB" },
  { value: "contract", label: "Contract.pdf", description: "310 KB" },
  { value: "photos", label: "Photos.zip", description: "48 MB" },
  { value: "invoice", label: "Invoice March.pdf", description: "96 KB" },
]

/** Files that are deleted together. It can be undone, so it does not ask. */
export default function ActionBarDemo({
  onDownload = () => {},
}: {
  onDownload?: (ids: string[]) => void
}) {
  const [rows, setRows] = React.useState(files)
  const [chosen, setChosen] = React.useState<string[]>([])
  // One for this list, so an old Undo never brings back more than it says. It goes with the list
  const undo = React.useId()
  React.useEffect(() => () => toast.dismiss(undo), [undo])

  function remove() {
    const before = rows
    setRows(rows.filter((file) => !chosen.includes(file.value)))
    setChosen([])
    toast(chosen.length === 1 ? "File deleted" : "Files deleted", {
      id: undo,
      action: { label: "Undo", onClick: () => setRows(before) },
    })
  }

  return (
    <div className="w-full max-w-md pb-20">
      <Card>
        <CheckboxGroup
          label="Files"
          className="px-(--mystic-indent)"
          options={rows}
          value={chosen}
          onValueChange={setChosen}
        />
      </Card>
      <ActionBar count={chosen.length} onClear={() => setChosen([])}>
        <Button
          size="sm"
          variant="ghost"
          icon={<DownloadIcon />}
          onClick={() => {
            onDownload(chosen)
            setChosen([])
          }}
        >
          Download
        </Button>
        <Button
          size="sm"
          variant="danger"
          icon={<TrashIcon />}
          onClick={remove}
        >
          Delete
        </Button>
      </ActionBar>
    </div>
  )
}
```
