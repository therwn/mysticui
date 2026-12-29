# ConfirmPopover

Install: `npx shadcn@latest add @mystic/confirm-popover`

Small confirmation next to the button that was pressed.

```tsx
import { ConfirmPopover } from "@/components/mystic/confirm-popover"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `children` | `ReactElement` | required | One Button. It opens the question. Give it no `onClick` |
| `title` | `ReactNode` | required | The question, with the thing in it: "Delete “Spring catalog”?" |
| `description` | `ReactNode` |  | What cannot be undone |
| `confirm` | `ReactNode` | required | The verb of the question: "Delete". Never "Yes" or "OK" |
| `onConfirm` | `() => void \| string \| Promise<void \| string>` | required | Return the promise and the button waits for it. Return a sentence when it did not work, and it stands above the buttons |
| `cancel` | `ReactNode` | `"Cancel"` |  |
| `errorText` | `ReactNode` | `"That did not work. Try again."` | Shown when the promise was rejected. Say what was not done: "The file was not deleted. Try again." |
| `tone` | `"danger" \| "primary"` | `"danger"` | `"primary"` for something that is not bad, but final, such as publishing |
| `side`, `align` |  | `"bottom"`, `"end"` | Like Popover |
| `className` | `string` |  | Applies to the popover, for example its width |

## Behavior

- There is no `open` to hold. It closes when `onConfirm` is through, and stays open with the reason when it is not.
- The focus starts on Cancel. Escape, a press beside it and Cancel close it, but not while it is working.
- What can be undone needs no question: do it at once, and offer Undo in a toast.
- Use it for one thing on one row or card. When a lot is lost, such as an account or a whole project, or when the question needs a field, use Dialog.
- In a Menu, open a Dialog instead: the row that was pressed is gone when the question comes.

## Examples

```tsx
"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import { ConfirmPopover } from "@/components/mystic/confirm-popover"
import { TrashIcon } from "@/components/mystic/icons"

/** Replace it with your own request. A rejected promise shows the error text. */
const deleteFile = () => new Promise<void>((done) => setTimeout(done, 900))

export default function ConfirmPopoverDemo() {
  const [gone, setGone] = React.useState(false)
  if (gone)
    return (
      <Button variant="secondary" onClick={() => setGone(false)}>
        Bring it back
      </Button>
    )

  return (
    <ConfirmPopover
      title="Delete “Contract.pdf”?"
      description="It is gone for everybody, and cannot be brought back."
      confirm="Delete"
      onConfirm={async () => {
        await deleteFile()
        setGone(true)
      }}
    >
      <Button variant="secondary" icon={<TrashIcon />}>
        Delete
      </Button>
    </ConfirmPopover>
  )
}
```
