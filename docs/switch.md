# Switch

Install: `npx shadcn@latest add @mystic/switch`

Switch with saving and failed states. The words are at the start of the row and the switch at the end, so a list of them lines up.

```tsx
import { Switch, type SwitchStatus } from "@/components/mystic/switch"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `ReactNode` | required | What is on or off: "Email notifications", not "Enable email notifications" |
| `description` | `ReactNode` | | A second, quieter line |
| `checked`, `defaultChecked` | `boolean` | `false` | |
| `onCheckedChange` | `(checked: boolean) => void` | | |
| `status` | `"idle" \| "loading" \| "error"` | `"idle"` | While loading, the thumb shows a spinner and a press does nothing. An error shakes the row once |
| `tick` | `boolean` | `false` | Draws a check in the thumb while it is on. While loading, the spinner takes its place. Same choice for every switch of an app |
| `shape` | `"soft" \| "round"` | `"soft"` | "round" is round all the way, track and thumb. Same choice for every switch of an app |
| `message` | `ReactNode` | | One line below, for example why it went back. Announced to screen readers |
| `ref` | `Ref<HTMLElement>` | | The switch, for example to focus it. `id` and `name` go to the hidden native input. In a test, find it by its role and label: `getByRole("switch", { name: "Email notifications" })` |
| `disabled` | `boolean` | `false` | |
| `className` | `string` | | Goes to the whole row |

## Behavior

- `label` is built in. Do not wrap it in a `<label>` or in your own row with `justify-between`.
- It fills its container. A row is 44px high, 56px with a description, and has no side padding. Stack them in a plain `<div>` without a gap. Inside a card or a window, give it `className="px-(--mystic-indent)"`, so it starts where the title starts.
- There is no Save button next to a switch. If the setting is sent with a form, use a Checkbox.
- Saving on a server: move it first, then save. Set `checked` to the new value together with `status="loading"`. When it is saved, go back to `"idle"`. If that fails, set `checked` back, and say so with `status="error"` and a `message`. There is no success status, because the switch itself shows it. With `tick`, the check is drawn when the spinner leaves.
- A save so fast that nobody would see the spinner does not need `loading`.

## Examples

```tsx
"use client"

import * as React from "react"

import { Switch, type SwitchStatus } from "@/components/mystic/switch"

// Stands in for your own request
const save = (on: boolean) =>
  new Promise<void>((resolve) => setTimeout(resolve, on ? 900 : 700))

export default function SwitchDemo() {
  const [email, setEmail] = React.useState(true)
  const [status, setStatus] = React.useState<SwitchStatus>("idle")

  async function change(next: boolean) {
    setEmail(next)
    setStatus("loading")
    try {
      await save(next)
      setStatus("idle")
    } catch {
      setEmail(!next)
      setStatus("error")
    }
  }

  return (
    <div className="w-full max-w-md">
      <Switch
        label="Email notifications"
        description="When someone mentions you"
        checked={email}
        onCheckedChange={change}
        status={status}
        message={status === "error" ? "Not saved. Try again in a moment." : null}
      />
      <Switch label="Compact view" />
    </div>
  )
}
```
