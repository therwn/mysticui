# FloatingButton

Install: `npx shadcn@latest add @mystic/floating-button`

The one thing that is done most on a page, in the corner and always in reach. With more than one, it opens into a list.

```tsx
import { FloatingButton } from "@/components/mystic/floating-button"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` | required | What it does, or what it opens: "New". Always its name |
| `showLabel` | `boolean` | `false` | Shows the word beside the icon |
| `icon` | `ReactNode` | ``<PlusIcon />`` | The plus turns into a cross while it is open |
| `actions` | `{ label, icon?, description?, onSelect?, href?, disabled? }[]` |  | What it opens into, three to five. The most common one last, closest to the thumb |
| `onClick` | `() => void` |  | With only one thing to do, instead of `actions` |
| `position` | `"window" \| "container"` | `"window"` | In the corner of the window, or of the nearest box with a position |
| `align` | `"start" \| "center" \| "end"` | `"end"` | Which corner |
| `className` | `string` |  | Applies to the button |

## Behavior

- One on a page, and only where people make something new again and again, such as a list of notes. On a computer the button beside the title of the page is better: `className="md:hidden"` for this one.
- It is the primary button of the page. Do not put a second one beside it.
- It lies above a BottomBar by itself.
- It goes beside the element with `mystic-page`, not into it, or it moves when a Dialog opens.
- Leave 80px of space at the end of the page, or it covers the last row.
- The rows are those of a Menu, with its keys.

## Examples

```tsx
"use client"

import { FloatingButton } from "@/components/mystic/floating-button"
import { CalendarIcon, FileIcon, FolderIcon } from "@/components/mystic/icons"

/** In the corner of the window. The one that is used most is closest to the thumb. */
export default function FloatingButtonDemo() {
  return (
    <FloatingButton
      label="New"
      actions={[
        { label: "Folder", icon: <FolderIcon />, onSelect: () => {} },
        { label: "Meeting", icon: <CalendarIcon />, onSelect: () => {} },
        { label: "Note", icon: <FileIcon />, onSelect: () => {} },
      ]}
    />
  )
}
```
