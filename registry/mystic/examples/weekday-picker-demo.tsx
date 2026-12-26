"use client"

import * as React from "react"

import {
  WeekdayPicker,
  type Weekday,
} from "@/components/mystic/weekday-picker"

/** The days a reminder comes on. */
export default function WeekdayPickerDemo() {
  const [days, setDays] = React.useState<Weekday[]>(["mon", "wed", "fri"])

  return (
    <WeekdayPicker
      label="Remind me on"
      name="days"
      required
      value={days}
      onValueChange={setDays}
      message={
        days.length === 7
          ? "Every day at 9:00."
          : "At 9:00 on each of these days."
      }
      className="w-full max-w-sm"
    />
  )
}
