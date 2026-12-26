# CurrencyField

Install: `npx shadcn@latest add @mystic/currency-field`

Takes an amount of money and writes it like the language does while it is typed. The symbol stands where the language puts it, and the currency can be chosen.

```tsx
import { CurrencyField } from "@/components/mystic/currency-field"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `ReactNode` | required | |
| `value`, `defaultValue` | `number \| null` | `null` | In whole units: `12.5` is 12 euros 50, not cents. `null` is an empty field, which is not `0` |
| `onValueChange` | `(value: number \| null) => void` | | On every key |
| `currency`, `defaultCurrency` | `string` | first of `currencies`, or `"USD"` | Three letters: `"EUR"` |
| `currencies` | `string[]` | | Those to choose from, in a menu at the end of the field. Without it the currency is fixed |
| `onCurrencyChange` | `(currency) => void` | | |
| `currencyName`, `currencyLabel` | `string` | | The name of the currency in a form, and the name of the menu |
| `whole` | `boolean` | `false` | Without cents |
| `locale` | `string` | that of the page | `<html lang>` decides, not the browser |
| `message` | `ReactNode` | | One line under the field: help, or what the status means |
| `status` | `"idle" \| "loading" \| "success" \| "error"` | `"idle"` | |
| `name` | `string` | | A form gets the plain number: `"1250.5"` |
| `className` | `string` | | Goes to the whole field |

All other props go to the `<input>`.

## Behavior

- A dot and a comma both begin the cents, whatever the language uses. The signs between the thousands come by themselves and are never typed.
- An amount that was copied is read in either way of writing: `1.234,56` and `1,234.56` are the same.
- The cents are filled up when the field is left. How many there are comes from the currency: none for the yen.
- Choosing another currency keeps the number. It converts nothing.
- There is no minus. For something that can be negative, or is counted up and down with buttons: NumberField.
- Keep money as a number only for the field. Store cents or a decimal type.

## Examples

```tsx
"use client"

import * as React from "react"

import { CurrencyField } from "@/components/mystic/currency-field"

/** An amount with its currency. Both are held here, because the message depends on them. */
export default function CurrencyFieldDemo() {
  const [amount, setAmount] = React.useState<number | null>(1250)
  const [currency, setCurrency] = React.useState("EUR")
  const large = amount !== null && amount > 10_000

  return (
    <CurrencyField
      label="Amount"
      name="amount"
      currencyName="currency"
      value={amount}
      onValueChange={setAmount}
      currency={currency}
      currencies={["EUR", "USD", "GBP", "TRY"]}
      onCurrencyChange={setCurrency}
      message={
        large ? "Takes a day longer at this height." : "Arrives tomorrow."
      }
      className="w-full max-w-sm"
    />
  )
}
```
