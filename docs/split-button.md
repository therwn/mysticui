# SplitButton

Install: `npx shadcn@latest add @mystic/split-button`

One button with two parts: the way most people want at a press, and the other ways behind an arrow.

```tsx
import { SplitButton } from "@/components/mystic/split-button"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `children` | `ReactNode` | required | What the large part does: "Publish" |
| `onClick` | `(event) => void` | | Of the large part |
| `menu` | `ReactNode` | required | The other ways, as rows of Menu: `MenuItem`, `MenuRadioGroup`, `MenuSeparator` |
| `menuLabel` | `string` | required | The name of the arrow, which has no words: "More ways to publish" |
| `variant` | `"primary" \| "secondary" \| "danger"` | `"primary"` | For both parts. There is no ghost |
| `size` | `"md" \| "sm"` | `"md"` | |
| `status`, `loadingText`, `successText`, `errorText` | as in Button | | For the large part. While it is loading, the arrow waits too |
| `icon`, `disabled`, `fullWidth`, `type`, `form`, `ref` | as in Button | | They go to the large part. `disabled` goes to both |
| `className` | `string` | | Goes to both together. Use it for width and placement only |

## Behavior

- There is no trigger and no `Menu` to write: `menu` takes the rows alone. Import `MenuItem` from `@/components/mystic/menu`.
- The menu opens below the whole button, not below the arrow, and lines up with its end.
- What is behind the arrow is about the same thing as the button: "Publish" with "Schedule" and "Save as draft". A way that destroys something goes last, after a `MenuSeparator` and with `variant="danger"`, and asks in a Dialog first. If it is about something else, it belongs in a Menu of its own.
- For a shortcut put a Kbd into the words: `<SplitButton …>Publish <Kbd keys="mod+enter" onPress={publish} /></SplitButton>`. It does nothing while the button is loading.
- What is behind the arrow must not be the only way to something important. Many people never open it.
- If the choice is one to keep, such as how to merge, use a `MenuRadioGroup` and let the words of the button follow it. If picking a row should do it at once, use `MenuItem`.
- If no way is clearly the usual one, use a Button that opens a Menu.
- It has the width of its longest text from the start when `status` is set, so set it from the start: `status="idle"`.

## Examples

```tsx
"use client"

import * as React from "react"

import type { ButtonStatus } from "@/components/mystic/button"
import { MenuItem } from "@/components/mystic/menu"
import { SplitButton } from "@/components/mystic/split-button"

/** Publishing at once is the usual way. The others are behind the arrow. */
export default function SplitButtonDemo({
  publish,
  onSchedule = () => {},
  onSaveDraft = () => {},
}: {
  publish: () => Promise<unknown>
  onSchedule?: () => void
  onSaveDraft?: () => void
}) {
  const [status, setStatus] = React.useState<ButtonStatus>("idle")

  return (
    <SplitButton
      status={status}
      loadingText="Publishing"
      successText="Published"
      errorText="Couldn’t publish"
      onClick={async () => {
        setStatus("loading")
        setStatus(
          await publish().then(
            () => "success" as const,
            () => "error" as const
          )
        )
      }}
      menuLabel="More ways to publish"
      menu={
        <>
          <MenuItem onClick={onSchedule}>Schedule for later</MenuItem>
          <MenuItem onClick={onSaveDraft}>Save as draft</MenuItem>
        </>
      }
    >
      Publish
    </SplitButton>
  )
}
```
