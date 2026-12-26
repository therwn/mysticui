"use client"

import * as React from "react"

import { NumberField } from "@/components/mystic/number-field"

export default function NumberFieldDemo() {
  const [seats, setSeats] = React.useState<number | null>(5)

  return (
    <div className="grid w-full max-w-md gap-(--mystic-gap)">
      <NumberField
        label="Seats"
        value={seats}
        onValueChange={setSeats}
        min={1}
        max={50}
        status={seats === null ? "error" : "idle"}
        message={seats === null ? "Enter how many people." : "Up to 50."}
      />
      <NumberField
        label="Budget"
        defaultValue={1200}
        min={0}
        step={50}
        format={{
          style: "currency",
          currency: "USD",
          maximumFractionDigits: 0,
        }}
      />
    </div>
  )
}
