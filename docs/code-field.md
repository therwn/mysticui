# CodeField

Install: `npx shadcn@latest add @mystic/code-field`

Input for one-time codes (OTP) and PINs. One field with a place for each character, and one patch that moves on to the place that is next. Others call it OTP input or PIN input.

```tsx
import { CodeField } from "@/components/mystic/code-field"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `ReactNode` | required | Stands above the field: "Code from the email" |
| `length` | `number` | `6` | |
| `groupSize` | `number` | | A gap after so many places, as the code is written in the message: `3` for 123 456 |
| `letters` | `boolean` | `false` | Letters and digits. Letters become capitals |
| `hidden` | `boolean` | `false` | Dots in place of the characters. For a PIN that nobody should see |
| `variant` | `"plain" \| "cipher"` | `"plain"` | `"cipher"` writes in runes: what is typed is solved out of them |
| `value`, `defaultValue` | `string` | `""` | |
| `onValueChange` | `(value: string) => void` | | After every character |
| `onComplete` | `(value: string) => void` | | All characters are there. Check the code here. Comes again when a full code was corrected |
| `status` | `"idle" \| "loading" \| "success" \| "error"` | `"idle"` | While `"loading"`, a wave runs through the code and it cannot be changed |
| `message` | `ReactNode` | | One line below |
| `placeLabel` | `(place, length) => string` | `"Character 2 of 6"` | The names of the places for screen readers, in the language of the page |
| `name`, `required`, `disabled`, `autoFocus`, `id`, `ref` | | | `ref` and `id` go to the first place |
| `className` | `string` | | For the place in the layout, such as `mx-auto` |

## Behavior

- It is one component. There is no `InputOTPGroup`, `InputOTPSlot` or `InputOTPSeparator`.
- Check the code in `onComplete`. There is no button to press: set `status="loading"`, then `"success"`, or `"error"` with a message.
- On an error, leave what was typed, so it can be compared with the message. Typing in a place replaces its character, and goes on to the next. Set `status` back to `"idle"` in `onValueChange`.
- Pasting fills all places, also with spaces or a dash in between. The code that a phone offers above its keyboard does too.
- `variant="cipher"` is the same field in a script of its own. A character comes as a rune and turns into what was typed. While `"loading"`, all of them are runes that keep changing, and the result solves them again. The runes are random and give nothing away. With `hidden` they stay runes. For a product that wants to say "this is locked", such as a vault or a wallet. One per page, and not beside a plain one.
- As wide as its places. On a narrow phone they move closer together, so eight still fit.
- Offer a way out below it: a ghost button "Send a new code", which can only be pressed again after a while.
- A password is an Input with `type="password"`. An amount is a NumberField.

## Examples

```tsx
"use client"

import * as React from "react"

import { CodeField } from "@/components/mystic/code-field"
import type { FieldStatus } from "@/components/mystic/field"

const messages = {
  idle: "We sent it to dana@studio.co.",
  loading: "Checking the code",
  success: "That’s it. Signing you in.",
  error: "That code doesn’t match. Try 123456.",
}

export default function CodeFieldDemo() {
  const [code, setCode] = React.useState("")
  const [status, setStatus] = React.useState<FieldStatus>("idle")
  const timer = React.useRef(0)
  React.useEffect(() => () => clearTimeout(timer.current), [])

  function check(code: string) {
    setStatus("loading")
    // Ask your server here
    timer.current = window.setTimeout(
      () => setStatus(code === "123456" ? "success" : "error"),
      1500
    )
  }

  return (
    <CodeField
      label="Code from the email"
      groupSize={3}
      value={code}
      onValueChange={(code) => {
        setCode(code)
        setStatus("idle")
      }}
      onComplete={check}
      status={status}
      message={messages[status]}
    />
  )
}
```
