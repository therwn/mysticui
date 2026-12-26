# ContextMenu

Install: `npx shadcn@latest add @mystic/context-menu`

The menu of a right click, or of a long press on touch. It unfolds from the point that was pressed. The rows are the same as in Menu and come from there.

```tsx
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuTrigger,
} from "@/components/mystic/context-menu"
import { MenuItem, MenuSeparator } from "@/components/mystic/menu"
```

## Parts

| Part | Use |
|---|---|
| `ContextMenu` | Holds the open state. `onOpenChange(open)` and `disabled`, which leaves the right click to the browser |
| `ContextMenuTrigger` | The area. A `div`, or another element as `render`: `render={<li />}`. While the menu is open it has `data-popup-open`, so you can mark what the menu belongs to: `className="data-popup-open:bg-(--mystic-picked)"` |
| `ContextMenuContent` | The menu. `aria-label` is required, because no button gives it a name: `aria-label="Actions for logo.svg"`. `className` for its width |

Rows: `MenuItem`, `MenuLink`, `MenuCheckboxItem`, `MenuRadioGroup`, `MenuRadioItem`, `MenuGroup`, `MenuSeparator` and `MenuSub`, all from `@/components/mystic/menu`. Read the guide of `menu` for their props. There is no `ContextMenuItem`.

## Behavior

- **Never the only way.** Nobody sees that an area has a right click. Everything in it is also behind a visible button, usually a Menu with three dots in the same row. Write the rows once as a component and use them in both.
- One `ContextMenu` per row of a list. Around a whole list it would not know which row was pressed.
- With the keyboard it opens with the menu key or Shift F10, when the focus is inside the area. So the area has to contain something that takes focus, such as the link or the button of the row.
- It opens to the side that has room. Arrow keys, typing the first letters and Escape work as in Menu.
- A row can open a dialog: set its state in `onClick`, and put the `Dialog` beside the `ContextMenu`, not inside it.
- Do not put it over text that people want to copy, over a field or over a link they may want to open in a new tab. They lose the menu of the browser there.

## Examples

```tsx
"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuTrigger,
} from "@/components/mystic/context-menu"
import { DotsIcon } from "@/components/mystic/icons"
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from "@/components/mystic/menu"

type Actions = (action: string, file: string) => void

/** A right click on a row and its button with three dots open the same rows. */
export default function ContextMenuDemo({
  onAction = () => {},
}: {
  onAction?: Actions
}) {
  return (
    <ul className="grid w-full max-w-md">
      {["logo.svg", "cover.png", "notes.md"].map((file) => (
        <ContextMenu key={file}>
          <ContextMenuTrigger
            render={<li />}
            className="flex items-center justify-between gap-3 rounded-(--mystic-radius-control) py-1 ps-4 pe-1 text-sm/5 transition-colors duration-200 data-popup-open:bg-(--mystic-picked)"
          >
            {file}
            <Menu>
              <MenuTrigger
                render={
                  <Button
                    variant="ghost"
                    icon={<DotsIcon />}
                    aria-label={`Actions for ${file}`}
                  />
                }
              />
              <MenuContent align="end">
                <FileActions file={file} onAction={onAction} />
              </MenuContent>
            </Menu>
          </ContextMenuTrigger>
          <ContextMenuContent aria-label={`Actions for ${file}`}>
            <FileActions file={file} onAction={onAction} />
          </ContextMenuContent>
        </ContextMenu>
      ))}
    </ul>
  )
}

/** Written once, used in both menus. */
function FileActions({ file, onAction }: { file: string; onAction: Actions }) {
  return (
    <>
      <MenuItem onClick={() => onAction("open", file)}>Open</MenuItem>
      <MenuItem shortcut="F2" onClick={() => onAction("rename", file)}>
        Rename
      </MenuItem>
      <MenuSeparator />
      <MenuItem variant="danger" onClick={() => onAction("delete", file)}>
        Delete
      </MenuItem>
    </>
  )
}
```
