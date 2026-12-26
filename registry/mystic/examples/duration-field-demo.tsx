"use client"

import * as React from "react"

import { DurationField } from "@/components/mystic/duration-field"

export default function DurationFieldDemo() {
  const [minutes, setMinutes] = React.useState<number | null>(45)

  return (
    <DurationField
      label="Length of the meeting"
      value={minutes}
      onValueChange={setMinutes}
      min={5}
      max={480}
      className="w-full max-w-xs"
    />
  )
}
