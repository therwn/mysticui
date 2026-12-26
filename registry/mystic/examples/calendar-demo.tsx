"use client"

import * as React from "react"

import { Calendar, type DateRange } from "@/components/mystic/calendar"
import { Card } from "@/components/mystic/card"

const taken = ["2027-03-12", "2027-03-13", "2027-03-24"]

export default function CalendarDemo() {
  const [stay, setStay] = React.useState<DateRange | null>([
    "2027-03-04",
    "2027-03-09",
  ])

  return (
    <Card title="Your stay" className="w-full max-w-sm">
      <Calendar
        range
        label="Your stay"
        value={stay}
        onValueChange={setStay}
        min="2027-03-02"
        isDisabled={(date) => taken.includes(date)}
      />
    </Card>
  )
}
