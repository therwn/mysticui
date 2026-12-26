"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import { DatePicker } from "@/components/mystic/date-picker"

export default function DatePickerDemo() {
  const [error, setError] = React.useState("")

  return (
    <form
      noValidate
      className="grid w-full max-w-md gap-(--mystic-gap)"
      onSubmit={(event) => {
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        // Text such as "2027-03-04"
        const [from, to] = data.getAll("stay")
        setError(from && to ? "" : "Choose the days of your stay.")
      }}
    >
      <DatePicker
        range
        name="stay"
        label="Your stay"
        min="2027-01-01"
        clearLabel="Clear days"
        status={error ? "error" : "idle"}
        message={error || "Type the days, or choose them."}
        onValueChange={() => setError("")}
      />
      <Button type="submit" fullWidth>
        Check availability
      </Button>
    </form>
  )
}
