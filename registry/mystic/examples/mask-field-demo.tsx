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
