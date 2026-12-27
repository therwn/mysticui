# Toolbar

Install: `npx shadcn@latest add @mystic/toolbar`

Row of tools that moves what doesn’t fit into a menu. Tab stops there once, the arrow keys go from tool to tool, and what has no room waits in a menu.

```tsx
import { Toolbar, type Tool } from "@/components/mystic/toolbar"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` | required | What is worked on, such as "Text". Not shown |
| `tools` | `Tool[][]` | required | Groups of tools. A line comes between two groups by itself |
| `plate` | `boolean` | `true` | Its own surface. `false` where it lies on one already, such as in a card |
| `moreLabel` | `string` | `"More"` | The name of the button with what has no room |
| `disabled` | `boolean` | `false` | All of them |

### Tool

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` | required | The name and the tooltip |
| `icon` | `ReactNode` | required |  |
| `onSelect` | `() => void` | required |  |
| `pressed` | `boolean` |  | With it the tool is a switch, `true` or `false` |
| `showLabel` | `boolean` | `false` | The label beside the icon, for the one that is not known by its icon |
| `shortcut` | `string` |  | Shown in the tooltip. Listening to the keys is up to you |
| `disabled` | `boolean` | `false` |  |

## Behavior

- Tools are data. There is no component for a button, a group or a line.
- It takes the width of its tools, and never more than there is. The last ones go into the menu first, so the important ones come first.
- For one of a few, such as list or board: ToggleGroup. For two or three buttons that belong together: ButtonGroup. For what can be done with chosen rows: ActionBar.
- A tool does something at once. What opens a form belongs into a Button beside it.

## Examples

```tsx
"use client"

import * as React from "react"

import {
  BoldIcon,
  ItalicIcon,
  LinkIcon,
  UndoIcon,
} from "@/components/mystic/icons"
import { Toolbar } from "@/components/mystic/toolbar"

export default function ToolbarDemo() {
  const [bold, setBold] = React.useState(false)
  const [italic, setItalic] = React.useState(false)

  return (
    <Toolbar
      label="Text"
      tools={[
        [{ label: "Undo", icon: <UndoIcon />, onSelect: () => {} }],
        [
          {
            label: "Bold",
            icon: <BoldIcon />,
            pressed: bold,
            onSelect: () => setBold(!bold),
          },
          {
            label: "Italic",
            icon: <ItalicIcon />,
            pressed: italic,
            onSelect: () => setItalic(!italic),
          },
        ],
        [{ label: "Link", icon: <LinkIcon />, onSelect: () => {} }],
      ]}
    />
  )
}
```
