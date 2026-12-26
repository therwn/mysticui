"use client"

import * as React from "react"

import { Slider, type SliderRange } from "@/components/mystic/slider"

export default function SliderDemo() {
  const [seats, setSeats] = React.useState(12)
  const [price, setPrice] = React.useState<SliderRange>([200, 800])

  return (
    <div className="grid w-full max-w-md gap-(--mystic-gap)">
      <Slider
        label="Team size"
        min={1}
        max={50}
        value={seats}
        onValueChange={setSeats}
        format={(count) => (count === 1 ? "1 person" : `${count} people`)}
        message={seats > 25 ? "More than 25 needs the Company plan." : undefined}
      />
      <Slider
        label="Price"
        max={2000}
        step={50}
        value={price}
        onValueChange={setPrice}
        format={{ style: "currency", currency: "EUR", maximumFractionDigits: 0 }}
        thumbLabels={["Lowest price", "Highest price"]}
      />
    </div>
  )
}
