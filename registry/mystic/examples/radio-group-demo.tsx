"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import { RadioGroup } from "@/components/mystic/radio-group"

const plans = [
  { value: "starter", label: "Starter", description: "1 project, 2 people" },
  {
    value: "team",
    label: "Team",
    description: "Any number of projects, 10 people",
  },
  { value: "company", label: "Company", description: "Any number of people" },
]

export default function RadioGroupDemo() {
  const [plan, setPlan] = React.useState<string | null>(null)
  const [missing, setMissing] = React.useState(false)
  const group = React.useRef<HTMLInputElement>(null)

  return (
    <form
      noValidate
      className="grid w-full max-w-md gap-(--mystic-gap)"
      onSubmit={(event) => {
        event.preventDefault()
        setMissing(!plan)
        if (!plan) group.current?.focus()
      }}
    >
      <RadioGroup
        ref={group}
        className="px-(--mystic-indent)"
        label="Plan"
        options={plans}
        value={plan}
        onValueChange={(next) => {
          setPlan(next)
          setMissing(false)
        }}
        status={missing ? "error" : "idle"}
        message={missing ? "Choose a plan." : null}
      />
      <Button type="submit" fullWidth>
        Continue
      </Button>
    </form>
  )
}
