# LogView

Install: `npx shadcn@latest add @mystic/log-view`

Live log that follows new lines.

```tsx
import { LogView, type LogLine } from "@/components/mystic/log-view"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` | required | What is running. Stands above the lines |
| `lines` | `(string \| LogLine)[]` | required | The oldest first. Hand over a new list when one comes |
| `detail` | `ReactNode` |  | At the end of the head, such as a Badge that says how it goes |
| `rows` | `number \| "fill"` | `10` | How many lines are seen. The height never changes. With `"fill"` it is as high as the place it stands in, which needs a height |
| `wrap` | `boolean` | `true` | Breaks long lines. Without it they go on to the side |
| `newLabel` | `string` | `"new"` | After the number on the button that leads to the end |
| `endLabel` | `string` | `"To the end"` | On the same button when nothing new has come |
| `empty` | `ReactNode` | `"Nothing yet"` |  |

### LogLine

| Prop | Type | Default | Notes |
|---|---|---|---|
| `text` | `string` | required |  |
| `id` | `Key` | `its place` | Needed when you drop old lines from the start |
| `level` | `"info" \| "success" \| "warning" \| "error"` |  | Colors the line. Most lines have none |
| `time` | `string` |  | As it should be read: `"14:02:07"` |

## Behavior

- It flows along with the end. As soon as somebody scrolls up it stays where it is, and a button shows how many lines have come since. At the end it follows again.
- Keep the last 1,000 to 2,000 lines and give each its `id`. More makes the page slow, and nobody reads them.
- Errors and warnings are also said in words, for people who cannot see the color.
- The button in the head copies all lines with their time.
- Codes for colors from a terminal are not read. Take them out first and set `level`.

## Examples

```tsx
"use client"

import { Badge } from "@/components/mystic/badge"
import { LogView } from "@/components/mystic/log-view"

export default function LogViewDemo() {
  return (
    <LogView
      label="Build"
      detail={<Badge tone="success">Done</Badge>}
      className="max-w-lg"
      lines={[
        { time: "14:02:07", text: "Installing 214 packages" },
        { time: "14:02:10", text: "Installed in 3.1 s", level: "success" },
        { time: "14:02:11", text: "Compiling /harbor" },
        {
          time: "14:02:12",
          text: "Picture without a size in app/boats/page.tsx:42",
          level: "warning",
        },
        { time: "14:02:19", text: "38 pages written", level: "success" },
      ]}
    />
  )
}
```
