"use client"

import * as React from "react"

import { DatePicker } from "@/components/mystic/date-picker"
import { TimePicker } from "@/components/mystic/time-picker"

/** A day and a time beside each other. Together they are "2027-03-04T14:30". */
export default function TimePickerDemo({
  taken = ["10:00", "10:15", "14:30"],
  onChoose = () => {},
}: {
  taken?: string[]
  onChoose?: (at: string) => void
}) {
  const [day, setDay] = React.useState<string | null>(null)
  const [time, setTime] = React.useState<string | null>(null)

  function choose(day: string | null, time: string | null) {
    setDay(day)
    setTime(time)
    if (day && time) onChoose(`${day}T${time}`)
  }

  return (
    <div className="grid w-full max-w-md gap-(--mystic-gap) sm:grid-cols-2">
      <DatePicker
        label="Day"
        min="2027-01-01"
        value={day}
        onValueChange={(day) => choose(day, time)}
      />
      <TimePicker
        label="Time"
        min="08:00"
        max="17:45"
        step={15}
        isDisabled={(time) => taken.includes(time)}
        value={time}
        onValueChange={(time) => choose(day, time)}
      />
    </div>
  )
}
