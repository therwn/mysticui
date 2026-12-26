# Kbd

Install: `npx shadcn@latest add @mystic/kbd`

The keys of a shortcut, as they are written on the keyboard at hand: ⌘ K on a Mac, Ctrl K everywhere else. With `onPress` it also listens for them, and the keys go down when they are pressed.

```tsx
import { Kbd } from "@/components/mystic/kbd"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `keys` | `string` | required | Joined with a plus: `"mod+shift+k"`, `"escape"`, `"?"`. `mod` is ⌘ on a Mac and Ctrl everywhere else |
| `onPress` | `(event: KeyboardEvent) => void` | | Runs when they are pressed, anywhere on the page. Without it, the keys are only shown |
| `className` and the rest of a `<kbd>` | | | |

Names: `mod`, `ctrl`, `alt`, `shift`, `enter`, `escape`, `backspace`, `delete`, `tab`, `space`, `up`, `down`, `left`, `right`. Anything else is a letter, a digit or a sign.

| Export | Notes |
|---|---|
| `useMac()` | Whether the keys are those of a Mac, for a sentence of your own. `false` on the server |

## Behavior

- Write `mod`, never `ctrl` or `⌘`, for a shortcut that people know from other apps. Do not ask for the platform yourself.
- One Kbd takes a whole combination. Do not put several beside each other with a plus between them.
- `onPress` replaces a `keydown` listener of your own. It stops when the Kbd leaves the page, so it belongs to a hint that is always there. For a shortcut that nobody sees, listen on `window`.
- It does nothing in a Button that is off or loading, or behind an open Dialog. A field that uses the same keys itself goes first, such as Ctrl Enter in a note of InlineEdit. You need no lock of your own.
- A single letter does nothing while someone writes in a field. With `mod` it works there too.
- It keeps the browser from doing its own thing with these keys. Leave `mod+t`, `mod+w` and `mod+n` alone: browsers do not give them away.
- In a Button it takes the color of the button. Put it after the words: `<Button>Send <Kbd keys="mod+enter" /></Button>`. The words are read out, so "Send Control Enter" is the name of the button. With `aria-hidden` on the Kbd it is only "Send".
- Menu, Tooltip and Command show the keys of their rows with their own `shortcut`.
- On a phone there are no keys. Hide a hint that is only about them with `pointer-coarse:hidden`.

## Examples

```tsx
"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import { Kbd } from "@/components/mystic/kbd"
import { Textarea } from "@/components/mystic/textarea"

/** The keys in the button do the same as the button, also while someone writes. */
export default function KbdDemo({
  onSend = () => {},
}: {
  onSend?: (note: string) => void
}) {
  const [note, setNote] = React.useState("")

  function send() {
    if (!note.trim()) return
    onSend(note.trim())
    setNote("")
  }

  return (
    <div className="grid w-full max-w-md justify-items-end gap-(--mystic-gap)">
      <Textarea
        className="w-full"
        label="Note for the team"
        value={note}
        onValueChange={setNote}
      />
      <Button onClick={send}>
        Send
        <Kbd
          aria-hidden="true"
          keys="mod+enter"
          onPress={send}
          className="pointer-coarse:hidden"
        />
      </Button>
    </div>
  )
}
```
