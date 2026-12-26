# EmojiPicker

Install: `npx shadcn@latest add @mystic/emoji-picker`

About 550 emojis that people really use, with a search that knows what they mean.

```tsx
import { EmojiPanel, EmojiPicker } from "@/components/mystic/emoji-picker"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `onSelect` | `(sign: string) => void` | required | The sign itself, such as `"👍"`, in the color that was set |
| `buttonLabel` | `string` | `"Add an emoji"` | The name of the button |
| `variant` | `"ghost" \| "secondary"` | `"ghost"` | Of the button |
| `size` | `"sm" \| "md"` | `"md"` | Of the button |
| `side`, `align` | `string` | `"bottom", "start"` | Where it opens |
| `keepOpen` | `boolean` | `false` | Stays open for more than one |

### EmojiPanel, and EmojiPicker too

| Prop | Type | Default | Notes |
|---|---|---|---|
| `groups` | `EmojiGroup[]` | `about 550 in English` | For another language or signs of your own. `readEmojis` makes them from a text |
| `label`, `empty`, `recentLabel`, `toneLabel` | `string` | `in English` | The words in it |

## Behavior

- It does not write into a field. Put the sign where the cursor is yourself, or add it to your reactions.
- Typing "lol", "ship" or "yes" finds it. The arrow keys walk through the rows, Enter takes one.
- Those that were chosen last and the skin tone are kept in this browser.
- The pictures come from the device, so they look different on every system.
- `EmojiPanel` is the same without a button, for a drawer or a page.
- For two to six fixed reactions show those as buttons. For yes or no there is LikeButton.

## Examples

```tsx
"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import { EmojiPicker } from "@/components/mystic/emoji-picker"
import { Textarea } from "@/components/mystic/textarea"

/** Puts the sign where the cursor is. */
export default function EmojiPickerDemo() {
  const field = React.useRef<HTMLTextAreaElement>(null)
  const [text, setText] = React.useState("")

  function add(sign: string) {
    const at = field.current?.selectionStart ?? text.length
    setText(text.slice(0, at) + sign + text.slice(at))
  }

  return (
    <div className="grid w-full max-w-md gap-2">
      <Textarea
        ref={field}
        label="Message"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <div className="flex justify-between">
        <EmojiPicker onSelect={add} />
        <Button>Send</Button>
      </div>
    </div>
  )
}
```
