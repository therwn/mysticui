# Popover

Install: `npx shadcn@latest add @mystic/popover`

Holds a small task beside the button that opens it: a filter, a quick setting, a link to copy. The page behind it stays usable. It slides out from behind the button and goes back there.

```tsx
import {
  Popover,
  PopoverActions,
  PopoverBody,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
} from "@/components/mystic/popover"
```

## Parts

| Part | Use |
|---|---|
| `Popover` | Holds the open state. Renders nothing itself |
| `PopoverTrigger` | Opens it. A secondary Button. For another one: `render={<Button variant="ghost" />}`. `ref`, `id`, `className`, `aria-*` and handlers go on `PopoverTrigger` itself |
| `PopoverContent` | The popover. Takes `title` and `description` as props |
| `PopoverBody` | Fields between the text and the buttons. Sets the space around and between them |
| `PopoverActions` | The buttons. They share the width evenly and keep it while loading, without `fullWidth` |
| `PopoverClose` | Closes it. A secondary Button, and takes `render` in the same way |

The parts are laid out like those of Dialog.

## Props

| Prop | Of | Type | Notes |
|---|---|---|---|
| `open`, `onOpenChange` | `Popover` | `boolean`, `(open: boolean) => void` | Pass both to control it. Without them it keeps its own state |
| `title` | `PopoverContent` | `ReactNode` | Names the task. Without one, pass `aria-label` |
| `description` | `PopoverContent` | `ReactNode` | One sentence |
| `side`, `align` | `PopoverContent` | `"bottom"`, `"start"` | Where it opens. It moves to the other side by itself when there is no room |
| `className` | `PopoverContent` | `string` | Its width: 288px unless you pass something like `w-96` |
| `initialFocus`, `finalFocus` | `PopoverContent` | `Ref`, `false` | Only if the defaults below do not fit |

## Behavior

- Focus goes to the first field or button, and back to the trigger. Escape, a click outside and `PopoverClose` close it.
- To close it after the work is done, control `open` and set it to `false`. The motion is the same.
- A click outside closes it without asking. So keep unsaved choices in a draft, take them over with the button, and reset the draft in `onOpenChange` when it is called with `true`. The example does this.
- Changes that take effect at once need no buttons at the bottom. Leave out `PopoverActions`.
- Plain text, CheckboxGroup, RadioGroup and Switch in `PopoverBody` take `className="px-(--mystic-pad)"`, to line up with the title. Fields do not.
- Select and Tooltip work inside it.
- Popover or something else: a list of actions is a Menu. A decision that has to be made now, or more than about three fields, is a Dialog. A few words about a button are a Tooltip.

## Examples

```tsx
"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import { CheckboxGroup } from "@/components/mystic/checkbox"
import {
  Popover,
  PopoverActions,
  PopoverBody,
  PopoverContent,
  PopoverTrigger,
} from "@/components/mystic/popover"

const states = [
  { value: "open", label: "Open" },
  { value: "paid", label: "Paid" },
  { value: "overdue", label: "Overdue" },
]

/** A filter. The choices count once Apply is pressed, a click outside drops them. */
export default function PopoverDemo({
  onApply = () => {},
}: {
  onApply?: (states: string[]) => void
}) {
  const [open, setOpen] = React.useState(false)
  const [applied, setApplied] = React.useState<string[]>([])
  const [draft, setDraft] = React.useState<string[]>([])

  function apply(next: string[]) {
    setApplied(next)
    onApply(next)
    setOpen(false)
  }

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (next) setDraft(applied)
      }}
    >
      <PopoverTrigger>
        {applied.length ? `Filter (${applied.length})` : "Filter"}
      </PopoverTrigger>
      <PopoverContent
        title="Filter invoices"
        description="Pick none to see them all."
      >
        <PopoverBody>
          <CheckboxGroup
            className="px-(--mystic-pad)"
            label="Status"
            options={states}
            value={draft}
            onValueChange={setDraft}
          />
        </PopoverBody>
        <PopoverActions>
          <Button variant="secondary" onClick={() => apply([])}>
            Clear
          </Button>
          <Button onClick={() => apply(draft)}>Apply</Button>
        </PopoverActions>
      </PopoverContent>
    </Popover>
  )
}
```
