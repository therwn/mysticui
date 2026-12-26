"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import { Input } from "@/components/mystic/input"
import { Stepper, StepperContent } from "@/components/mystic/stepper"

const steps = [
  { value: "team", label: "Team" },
  { value: "address", label: "Address" },
  { value: "invite", label: "Invite" },
] as const

type Step = (typeof steps)[number]["value"]

export default function StepperDemo() {
  const [step, setStep] = React.useState<Step>("team")
  const [complete, setComplete] = React.useState(false)
  const at = steps.findIndex((one) => one.value === step)

  function go(to: Step) {
    setComplete(false)
    setStep(to)
  }

  return (
    <form
      noValidate
      className="grid w-full max-w-xl gap-8"
      onSubmit={(event) => {
        event.preventDefault()
        // Check the fields of this step here, before the next one opens
        if (at < steps.length - 1) setStep(steps[at + 1].value)
        else setComplete(true)
      }}
    >
      <Stepper
        label="New team"
        steps={steps}
        value={step}
        onValueChange={go}
        complete={complete}
      >
        <StepperContent value="team">
          <Input label="Name of the team" name="team" />
        </StepperContent>
        <StepperContent value="address">
          <Input label="Web address" name="address" />
        </StepperContent>
        <StepperContent value="invite">
          <Input label="First member's email" name="email" type="email" />
        </StepperContent>
      </Stepper>
      <div className="flex justify-between gap-(--mystic-gap)">
        <Button
          variant="secondary"
          disabled={at === 0}
          onClick={() => go(steps[at - 1].value)}
        >
          Back
        </Button>
        <Button type="submit" disabled={complete}>
          {at < steps.length - 1 ? "Continue" : "Create team"}
        </Button>
      </div>
    </form>
  )
}
