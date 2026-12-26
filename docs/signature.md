# Signature

Install: `npx shadcn@latest add @mystic/signature`

A place to sign with a finger, a pen or a mouse. The line gets thinner where the pen is fast, and what is taken back is written backwards, as it was written.

```tsx
import { Signature } from "@/components/mystic/signature"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `ReactNode` | required | Rests inside the field, such as "Sign here" |
| `onValueChange` | `(value: string \| null) => void` | | After every stroke, undo and clear. `null` when it is empty |
| `message`, `status` | as in Input | | |
| `name`, `required`, `disabled`, `id` | | | The form gets the same text |
| `undoLabel`, `clearLabel`, `signedText`, `emptyText` | `string` | English | For screen readers |
| `className` | `string` | | |

There is no `value`: a signature is not written by a program. To show one that is saved, use an `<img>`.

## Behavior

- The value is a picture as text, `data:image/svg+xml,…`: black ink on nothing, cut to the ink, and sharp at any size. It goes straight into `<img src>`. A few kilobytes long.
- On a dark page the ink is written light, but the picture stays black. Show it on a light ground, or with `dark:invert`.
- For a PDF that takes only PNG, draw the picture on a canvas. Do not take a screenshot of the field.
- It is 160px high, and as wide as its place. Signing on a phone needs the full width.
- A drag on it never scrolls the page, so leave room beside it on a phone.
- Undo and Clear come with the first stroke. Ctrl Z and Backspace do the same from the keyboard.
- Not everybody can draw with a pointer. Always offer another way beside it: an Input for the full name, with a Checkbox that says it counts as a signature.
- A picture of a name proves little. Save who signed, what and when along with it.

## Examples

```tsx
"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import { Card } from "@/components/mystic/card"
import { Checkbox } from "@/components/mystic/checkbox"
import { Input } from "@/components/mystic/input"
import { Signature } from "@/components/mystic/signature"

/** Signing for a delivery. Who cannot draw with a pointer writes the name and ticks the box. */
export default function SignatureDemo({
  onSign = () => {},
}: {
  onSign?: (signed: { name: string; picture: string | null }) => void
}) {
  const [picture, setPicture] = React.useState<string | null>(null)
  const [typed, setTyped] = React.useState(false)
  const [missing, setMissing] = React.useState(false)

  return (
    <Card title="Received in good order" className="w-full max-w-md">
      <form
        noValidate
        className="grid gap-(--mystic-gap)"
        onSubmit={(event) => {
          event.preventDefault()
          const name = String(new FormData(event.currentTarget).get("name"))
          if (!name || !(picture || typed)) return setMissing(true)
          onSign({ name, picture })
        }}
      >
        <Input label="Full name" name="name" autoComplete="name" />
        <Signature
          label="Sign here"
          disabled={typed}
          onValueChange={(picture) => {
            setPicture(picture)
            setMissing(false)
          }}
          status={missing ? "error" : "idle"}
          message={
            missing ? "Fill in your name, and sign or tick the box." : undefined
          }
        />
        <Checkbox
          className="px-(--mystic-pad)"
          label="My name counts as my signature"
          checked={typed}
          onCheckedChange={(typed) => {
            setTyped(typed)
            setMissing(false)
          }}
        />
        <Button type="submit" fullWidth>
          Confirm
        </Button>
      </form>
    </Card>
  )
}
```
