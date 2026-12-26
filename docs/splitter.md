# Splitter

Install: `npx shadcn@latest add @mystic/splitter`

Two parts that share the room, with a handle between them. It follows the finger, and gives way a little where it cannot go further.

```tsx
import { Splitter } from "@/components/mystic/splitter"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` | required | Names the handle for screen readers, such as "Width of the list" |
| `children` | two elements | required | Exactly two, the first and the second part. There is no `SplitterPanel`. For three, put a Splitter into one of them |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | `"vertical"` puts one above the other |
| `defaultSize`, `size` | `number` | `50` | How much of the room the first part has, in percent |
| `onSizeChange` | `(size: number) => void` | | All the way while it is dragged |
| `onSizeCommitted` | `(size: number) => void` | | Once, when it is let go. Save here |
| `minStart`, `minEnd` | `number` | `160` | The least room of each part, in **pixels** |
| `collapsible` | `boolean` | `false` | The first part can be folded away. Its size is `0` then |
| `line` | `boolean` | `false` | A hairline instead of a gap, for two parts on one surface |
| `className` | `string` | | Its height belongs here |

## Behavior

- Give it a height, such as `className="h-96"` or `h-full`. Both parts are as high as it is, and what is in them fills them: a Card as the child is as high as the part.
- What is longer scrolls inside its part: put a ScrollArea there.
- Two Cards beside each other: leave `line` off. One Card with two parts in it: `line`, and the surface around it needs `overflow-clip`.
- Where there is less room than both `min` together, such as on a phone, the parts lie below each other and the handle is gone. Each part is then as high as its content, whatever height you gave.
- The handle takes the arrow keys, with Shift in larger steps, Home and End. A double click puts it back to `defaultSize`.
- With `collapsible` it folds when it is pulled past half of `minStart`, and with Enter. Enter brings it back to the size it had.
- To remember it, save the size from `onSizeCommitted` and pass it as `defaultSize`. On the server it is known only from a cookie.
- It is for people who change the room often, such as a list and what is chosen in it. For a menu beside the page use Sidebar.

## Examples

```tsx
"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import { Card, CardText } from "@/components/mystic/card"
import { ScrollArea } from "@/components/mystic/scroll-area"
import { Splitter } from "@/components/mystic/splitter"

const mails = [
  { id: "1", from: "Mara Lindqvist", title: "Keys for Friday" },
  { id: "2", from: "Tom Okafor", title: "Quote for the roof" },
  { id: "3", from: "Harbor Office", title: "Your invoice for March" },
  { id: "4", from: "June Park", title: "Photos of the garden" },
  { id: "5", from: "Elias Brandt", title: "Can we move the meeting?" },
]

/** A list and what is chosen in it. Where there is little room, one lies below the other. */
export default function SplitterDemo({
  onResize = () => {},
}: {
  onResize?: (size: number) => void
}) {
  const [open, setOpen] = React.useState(mails[0])

  return (
    <Splitter
      label="Width of the list"
      defaultSize={40}
      minStart={200}
      minEnd={240}
      onSizeCommitted={onResize}
      className="h-80 w-full max-w-3xl"
    >
      <Card title="Inbox">
        <ScrollArea label="Inbox">
          <ul>
            {mails.map((mail) => (
              <li key={mail.id}>
                <Button
                  variant="ghost"
                  fullWidth
                  aria-current={mail === open || undefined}
                  className="justify-start aria-[current]:bg-(--mystic-picked)"
                  onClick={() => setOpen(mail)}
                >
                  <span className="block truncate">{mail.title}</span>
                </Button>
              </li>
            ))}
          </ul>
        </ScrollArea>
      </Card>
      <Card title={open.title} description={open.from}>
        <CardText className="text-pretty text-mystic-mute">
          Pull the space between the two parts to give this one more room, or
          use the arrow keys.
        </CardText>
      </Card>
    </Splitter>
  )
}
```
