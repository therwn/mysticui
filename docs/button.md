# Button

Install: `npx shadcn@latest add @mystic/button`

Starts a task and shows how it went, in place. Renders a native `<button>` through Base UI, and accepts every prop that a button accepts.

```tsx
import { Button } from "@/components/mystic/button"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `variant` | `"primary" \| "secondary" \| "ghost" \| "danger"` | `"primary"` | `danger` is for actions that are hard to undo |
| `size` | `"sm" \| "md"` | `"md"` | 32px or 40px high. Corner and padding follow. For a whole area use `data-density` instead |
| `fullWidth` | `boolean` | `false` | Fills its container, and keeps its size while loading |
| `icon` | `ReactNode` | | Sits before the label. The status icon replaces it while there is a status. Without children, the button is a square around its icon and needs an `aria-label` |
| `status` | `"idle" \| "loading" \| "success" \| "error"` | | You own it. Every change animates by itself |
| `disabled`, `focusableWhenDisabled` | `boolean` | `false` | A button that gets disabled by its own press needs the second one too, or the keyboard loses its place |
| `ref` | `Ref<HTMLElement>` | | The `<button>` |
| `loadingText`, `successText`, `errorText` | `ReactNode` | the label | Shown in that status, and read out by screen readers |

## Behavior

- Without `fullWidth`, the button folds into a small square while loading, then opens to the next label. With `fullWidth`, it shows the spinner and `loadingText` in place.
- In forms and any row where the layout sets the width, use `fullWidth`. Inside `DialogActions` it is already on. Two of them in a flex row share it evenly. A button that folds there leaves a hole.
- While loading, it ignores clicks and stays focusable. Do not set `disabled` as well.
- In a form, pass `type="submit"`. The default is `"button"`. While loading, pressing Enter in a field does not submit again.
- Pass `status="idle"` from the first render if the button will ever have a status. Screen reader announcements need it.
- `status` does not reset itself. Set it back to `"idle"` when the message has been seen, after about 2 seconds.
- A label never breaks. Where it can be longer than the button, as in a narrow list, cut it with dots: `<span className="block truncate">`. Not together with `status`.
- `Button` is for actions. For a link that looks like one, put the same look on the link itself, as below. There is no `asChild`.
- A square button with only an icon also gets a Tooltip with the same words, unless everybody knows the icon. For three dots, a cross or a plus the `aria-label` is enough.
- Icons come from `@/components/mystic/icons`. They move when the button is pointed at. See the guide of Icons for keeping them still.
- Do not put your own spinner or check icon inside. Do not change its height or corner with `className`. Use `size`.

## Links

```tsx
import Link from "next/link"
import { buttonVariants } from "@/components/mystic/button-variants"

<Link href="/pricing" data-tone="secondary" data-pressable className={buttonVariants()}>
  See pricing
</Link>
```

`data-tone` takes the values of `variant`. `buttonVariants` takes `size` and `fullWidth`. For a link with an icon, add `data-icon`. Works in server components.

## Examples

```tsx
import { Button } from "@/components/mystic/button"

export default function ButtonDemo() {
  return (
    <div className="flex flex-wrap items-center gap-(--mystic-gap)">
      <Button>Save changes</Button>
      <Button variant="secondary">Preview</Button>
      <Button variant="ghost">Cancel</Button>
      <Button variant="danger">Delete project</Button>
    </div>
  )
}
```

```tsx
"use client"

import * as React from "react"

import { Button, type ButtonStatus } from "@/components/mystic/button"

/** Runs a task and shows its result in the button. Pass the request as `onSend`. */
export default function ButtonStatusDemo({
  onSend = () => new Promise((resolve) => setTimeout(resolve, 1500)),
}: {
  onSend?: () => Promise<unknown>
}) {
  const [status, setStatus] = React.useState<ButtonStatus>("idle")

  React.useEffect(() => {
    if (status !== "success" && status !== "error") return
    const timer = setTimeout(() => setStatus("idle"), 2200)
    return () => clearTimeout(timer)
  }, [status])

  async function send() {
    setStatus("loading")
    try {
      await onSend()
      setStatus("success")
    } catch {
      setStatus("error")
    }
  }

  return (
    <Button
      fullWidth
      status={status}
      loadingText="Sending"
      successText="Invite sent"
      errorText="Could not send"
      onClick={send}
    >
      Send invite
    </Button>
  )
}
```
