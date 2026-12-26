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
