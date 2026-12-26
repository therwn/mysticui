# ButtonGroup

Install: `npx shadcn@latest add @mystic/button-group`

Buttons that belong together stand on one tray. Only the outer corners stay round.

```tsx
import { ButtonGroup } from "@/components/mystic/button-group"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` | required | What they are for, such as "Zoom". Read out, not shown |
| `children` | `Button` | required | Two to five, all of one `size` and one `variant` |
| `vertical` | `boolean` | `false` | Below each other |
| `fullWidth` | `boolean` | `false` | Fills its container, and the buttons share it evenly. Keep the labels short: they do not wrap |

## Behavior

- The buttons are ordinary Buttons, and each is its own Tab stop. Put them in directly: a wrapper around one of them, such as a Tooltip, is fine as long as it draws no element of its own.
- Every button does something. When one of them stays pressed, such as list or board, it is a ToggleGroup.
- One action with other ways to do the same is a SplitButton, not a group with a Menu in it.
- A main button and a Cancel do not belong together in this way. They stand side by side with `gap-(--mystic-gap)`.
- Do not use `variant="ghost"`: without a surface there is nothing to join.

## Examples

```tsx
"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import { ButtonGroup } from "@/components/mystic/button-group"
import { MinusIcon, PlusIcon } from "@/components/mystic/icons"

/** Smaller, back to the start, larger. */
export default function ButtonGroupDemo() {
  const [zoom, setZoom] = React.useState(100)

  return (
    <ButtonGroup label="Zoom">
      <Button
        variant="secondary"
        icon={<MinusIcon />}
        aria-label="Smaller"
        disabled={zoom <= 50}
        onClick={() => setZoom(zoom - 25)}
      />
      <Button
        variant="secondary"
        aria-label={`${zoom}%, back to 100%`}
        className="w-20 tabular-nums"
        onClick={() => setZoom(100)}
      >
        {zoom}%
      </Button>
      <Button
        variant="secondary"
        icon={<PlusIcon />}
        aria-label="Larger"
        disabled={zoom >= 200}
        onClick={() => setZoom(zoom + 25)}
      />
    </ButtonGroup>
  )
}
```
