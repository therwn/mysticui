# Menu

Install: `npx shadcn@latest add @mystic/menu`

Dropdown menu with actions, choices and submenus. The menu slides out from behind that button and goes back there.

```tsx
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from "@/components/mystic/menu"
```

## Parts

| Part | Use |
|---|---|
| `Menu` | Holds the open state. Renders nothing itself. `open`, `defaultOpen` and `onOpenChange` are optional |
| `MenuTrigger` | Opens it. A secondary Button. For another one: `render={<Button variant="ghost" size="sm" icon={<DotsIcon />} aria-label="More" />}`. `ref`, `id`, `className`, `aria-*` and handlers go on `MenuTrigger` itself |
| `MenuContent` | The menu. `side` (`"bottom"`), `align` (`"start"`), and `className` for its width. There is no `sideOffset`: the distance is right on both surfaces. Only when the button lies in a bar that the menu should clear, add the pixels to its edge with `away`, and for a button that is only a part of something, pass that as `anchor` |
| `MenuItem` | Does something, then the menu closes. Use `onClick`, there is no `onSelect` |
| `MenuLink` | Goes to a page. `href`, or `render={<Link href="/settings" />}` for the link of a framework. `current` marks the page that is open |
| `MenuSeparator` | A faint line. Goes before what deletes something |
| `MenuGroup` | Rows under a quiet heading, given as `label`. There is no `MenuLabel` |
| `MenuCheckboxItem` | Turns something on or off: `checked` and `onCheckedChange`. The menu stays open. `mark="switch"` shows a switch instead of a check, for what takes effect at once, such as a connected app |
| `MenuRadioGroup`, `MenuRadioItem` | One of a few: `label`, `value` and `onValueChange` on the group, `value` on each item. The menu stays open |
| `MenuSub` | A row that opens another menu beside it. The row says `label`, and `hint` what is chosen in it. The children are the rows of the second menu. There is no `MenuSubTrigger` or `MenuSubContent` |

## Props of a row

`MenuItem`, `MenuLink`, `MenuCheckboxItem`, `MenuRadioItem` and `MenuSub` share these.

| Prop | Type | Notes |
|---|---|---|
| `icon` | `ReactNode` | Before the label, 18px. Once one row has an icon, the labels of all rows line up. Give one to every row or to none: a single icon would push all the other labels aside |
| `description` | `ReactNode` | A second, quieter line. Only if the label alone is not clear |
| `disabled` | `boolean` | Stays in view and cannot be picked. Not on `MenuLink` |
| `closeOnClick` | `boolean` | Changes what is said above, for example `closeOnClick={false}` on a `MenuItem` |

Only on `MenuItem`: `variant="danger"` for what destroys something, `shortcut="F2"`, which is only shown, and `endIcon={<DownloadIcon />}`, for a single icon in a menu whose rows have none: it stands at the end, below the keys. The keys have to work while the menu is closed, so listen for them on `window` or on the list that has the focus. Do not show keys that do nothing.

## Behavior

- Arrow keys, Home, End and typing the first letters work by themselves. Escape and a click outside close it. Focus goes back to the button.
- A long menu scrolls, and fades at the edge where it goes on. Without room below the button, it opens above it.
- A `MenuItem` can open a dialog: set the state of the dialog in `onClick`, and put the `Dialog` beside the `Menu`, not inside it. The dialog grows out of the row. When it closes, it goes back into the button of the menu, and so does the focus.
- To choose one of a few in a second menu, put a `MenuRadioGroup` without a `label` inside `MenuSub`. The row already says what it is about: `<MenuSub label="Role" hint={role}><MenuRadioGroup value={role} onValueChange={setRole}>…`.
- A trigger with only an icon needs an `aria-label`. That name is also the name of the menu.
- A menu is for actions. To pick a value of a form, use Select. For fields or text, use Popover.
- Two to seven rows are easy to read. One level of `MenuSub` is enough, and it works badly on a phone. Prefer a dialog for more.
- After the action, say it with a toast if the result is not visible on the page.

## Examples

```tsx
"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import {
  Dialog,
  DialogActions,
  DialogClose,
  DialogContent,
} from "@/components/mystic/dialog"
import { DotsIcon } from "@/components/mystic/icons"
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuSub,
  MenuTrigger,
} from "@/components/mystic/menu"

/** What can be done with a project. The last row asks first, in a dialog. */
export default function MenuDemo({
  onAction = () => {},
}: {
  onAction?: (action: string) => void
}) {
  const [deleting, setDeleting] = React.useState(false)

  return (
    <>
      <Menu>
        <MenuTrigger
          render={
            <Button
              variant="secondary"
              icon={<DotsIcon />}
              aria-label="Project options"
            />
          }
        />
        <MenuContent>
          <MenuItem shortcut="F2" onClick={() => onAction("rename")}>
            Rename
          </MenuItem>
          <MenuItem onClick={() => onAction("duplicate")}>Duplicate</MenuItem>
          <MenuSub label="Move to">
            <MenuItem onClick={() => onAction("move:design")}>Design</MenuItem>
            <MenuItem onClick={() => onAction("move:sales")}>Sales</MenuItem>
          </MenuSub>
          <MenuSeparator />
          <MenuItem variant="danger" onClick={() => setDeleting(true)}>
            Delete
          </MenuItem>
        </MenuContent>
      </Menu>

      <Dialog open={deleting} onOpenChange={setDeleting}>
        <DialogContent
          title="Delete this project?"
          description="Its files are removed for everyone. This cannot be undone."
        >
          <DialogActions>
            <DialogClose>Keep it</DialogClose>
            <Button
              variant="danger"
              onClick={() => {
                onAction("delete")
                setDeleting(false)
              }}
            >
              Delete
            </Button>
          </DialogActions>
        </DialogContent>
      </Dialog>
    </>
  )
}
```

```tsx
"use client"

import * as React from "react"

import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroup,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuTrigger,
} from "@/components/mystic/menu"

/** How a list is shown. The menu stays open while these are changed. */
export default function MenuViewDemo() {
  const [order, setOrder] = React.useState("newest")
  const [archived, setArchived] = React.useState(false)

  return (
    <Menu>
      <MenuTrigger>View</MenuTrigger>
      <MenuContent align="end" className="w-60">
        <MenuRadioGroup label="Sort by" value={order} onValueChange={setOrder}>
          <MenuRadioItem value="newest">Newest first</MenuRadioItem>
          <MenuRadioItem value="name">Name</MenuRadioItem>
        </MenuRadioGroup>
        <MenuSeparator />
        <MenuGroup label="Show">
          <MenuCheckboxItem checked={archived} onCheckedChange={setArchived}>
            Archived
          </MenuCheckboxItem>
        </MenuGroup>
      </MenuContent>
    </Menu>
  )
}
```
