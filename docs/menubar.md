# Menubar

Install: `npx shadcn@latest add @mystic/menubar`

The menus of a desktop app: File, Edit, View. Once one is open, the others open as the pointer or the arrow keys reach them.

```tsx
import { Menubar, MenubarMenu } from "@/components/mystic/menubar"
import { MenuItem, MenuSeparator } from "@/components/mystic/menu"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` | required | What the menus are for, such as "Document". Not shown |
| `children` | `ReactNode` | required | `MenubarMenu`s |
| `disabled` | `boolean` | `false` |  |

### MenubarMenu

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` | required | One word |
| `children` | `ReactNode` | required | The rows of Menu: `MenuItem`, `MenuCheckboxItem`, `MenuRadioGroup`, `MenuSub`, `MenuSeparator` |
| `strong` | `boolean` | `false` | Heavier, for the name of the app |
| `disabled` | `boolean` | `false` |  |

## Behavior

- Only for an app in which people work for hours, such as an editor. The pages of a site belong into Header or Sidebar.
- It has no surface of its own. Put it at the top of the window.
- Not on a phone. Show one Menu behind a button there: `className="max-md:hidden"`.
- A `shortcut` on a row is only shown. Listening to the keys is up to you.

## Examples

```tsx
import { MenuItem, MenuSeparator } from "@/components/mystic/menu"
import { Menubar, MenubarMenu } from "@/components/mystic/menubar"

export default function MenubarDemo() {
  return (
    <Menubar label="Document">
      <MenubarMenu label="File">
        <MenuItem shortcut="Ctrl N">New page</MenuItem>
        <MenuItem shortcut="Ctrl O">Open</MenuItem>
        <MenuSeparator />
        <MenuItem shortcut="Ctrl S">Save</MenuItem>
      </MenubarMenu>
      <MenubarMenu label="Edit">
        <MenuItem shortcut="Ctrl Z">Undo</MenuItem>
        <MenuItem shortcut="Ctrl C">Copy</MenuItem>
        <MenuItem shortcut="Ctrl V">Paste</MenuItem>
      </MenubarMenu>
    </Menubar>
  )
}
```
