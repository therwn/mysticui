# MaskField

Install: `npx shadcn@latest add @mystic/mask-field`

Takes a text with a fixed shape, such as a card number, an expiry date or an IBAN. The signs in between come by themselves, and the places that are still empty are seen.

```tsx
import { cardMask, MaskField } from "@/components/mystic/mask-field"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `ReactNode` | required | |
| `mask` | `string \| (value) => string` | required | `0` is a digit, `A` a letter, `*` one or the other. Everything else stands as it is: `"00 / 00"`. `cardMask` is a function that knows how a card number is grouped |
| `value`, `defaultValue` | `string` | `""` | Only what is typed, without the signs of the mask: `"4242424242424242"`, never `"4242 4242 …"` |
| `onValueChange` | `(value) => void` | | The same raw text |
| `onComplete` | `(value) => void` | | When the last place is filled |
| `placeholder` | `string` | dots | Has the shape of the mask: `"MM / YY"` for `"00 / 00"` |
| `message` | `ReactNode` | | One line under the field: help, or what the status means |
| `status` | `"idle" \| "loading" \| "success" \| "error"` | `"idle"` | |
| `name` | `string` | | A form gets the raw text |
| `className` | `string` | | Goes to the whole field |

All other props go to the `<input>`, such as `autoComplete="cc-number"`.

## Behavior

- Letters become capitals. A letter where a digit belongs is left out. Text that was copied can have other signs in between, `4242-4242` is read as well.
- `A`, `0` and `*` always mean a place, so a mask cannot have a fixed capital A or zero in it. Write what is always the same into the label or the message instead.
- It does not check whether the number exists. For a card or an IBAN do that on the server or with your payment provider, and show the answer with `status` and `message`.
- Set `autoComplete` for cards: `cc-number`, `cc-exp`, `cc-csc`. Without it nobody gets their card offered. The default is `off`.
- `lib/mystic-masks.ts` has `writeMask(value, mask)` to show a stored value as text elsewhere, on a server too.
- Never for a phone number: PhoneField. Never for a code that was sent: CodeField. Never for an amount: CurrencyField.

## Examples

```tsx
"use client"

import * as React from "react"

import { cardMask, MaskField } from "@/components/mystic/mask-field"

/** The three fields of a card. The browser can fill them in, because each says what it is. */
export default function MaskFieldDemo() {
  const [number, setNumber] = React.useState("")

  return (
    <div className="grid w-full max-w-sm gap-(--mystic-gap)">
      <MaskField
        label="Card number"
        name="number"
        mask={cardMask}
        autoComplete="cc-number"
        value={number}
        onValueChange={setNumber}
      />
      <div className="grid grid-cols-2 gap-(--mystic-gap)">
        <MaskField
          label="Expires"
          name="expires"
          mask="00 / 00"
          placeholder="MM / YY"
          autoComplete="cc-exp"
        />
        <MaskField
          label="Security code"
          name="code"
          // American Express has four digits
          mask={/^3[47]/.test(number) ? "0000" : "000"}
          autoComplete="cc-csc"
        />
      </div>
    </div>
  )
}
```
