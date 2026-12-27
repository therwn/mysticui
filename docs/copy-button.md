# CopyButton

Install: `npx shadcn@latest add @mystic/copy-button`

Puts a text on the clipboard and says so in its own place. The two sheets become one with a check on it.

```tsx
import { CopyButton } from "@/components/mystic/copy-button"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `text` | `string \| (() => string \| Promise<string>)` | required | What is copied. A function is called on the press, for something long or something that has to be made first |
| `label` | `string` | `"Copy"` | Say what is copied: "Copy link". Read out in any case, seen with `showLabel` |
| `showLabel` | `boolean` | `false` | Shows the words beside the icon |
| `copiedLabel`, `failedLabel` | `string` | `"Copied"`, `"Couldn't copy"` | They take the place of the label for a moment, and are read out |
| `onCopied` | `(text) => void` | | The text is on the clipboard |
| `size`, `variant` | as in Button | `"sm"`, `"ghost"` | |
| `disabled`, `className` and the rest of a Button | | | |

## Behavior

- It does the copying itself. Do not call `navigator.clipboard`, hold a `copied` state or start a timer, and do not show a Toast as well.
- For a secret that only the server knows, pass a function that fetches it. It also works in Safari, which allows no copying after waiting.
- Without https it copies the old way. If that is not allowed either, the button shakes and says so.
- With `showLabel` the button is as wide as the words it shows, and follows them on the spring. Beside something that must not move, give all three labels about the same length: "Copy", "Done", "Retry".
- Code that is shown belongs in a CodeBlock, which has the button already.
- A button that generates or downloads something is a Button with a `status`.

## Examples

```tsx
"use client"

import { CopyButton } from "@/components/mystic/copy-button"

/** A link that can be read, and copied with the button beside it. */
export default function CopyButtonDemo({
  link = "https://example.com/invite/k3v9",
}: {
  link?: string
}) {
  return (
    <div className="flex max-w-md items-center gap-2 text-sm/5">
      <span className="min-w-0 truncate text-mystic-mute">{link}</span>
      <CopyButton text={link} label="Copy link" />
    </div>
  )
}
```
