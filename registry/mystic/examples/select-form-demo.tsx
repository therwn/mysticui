"use client"

import * as React from "react"

import { Button, type ButtonStatus } from "@/components/mystic/button"
import { Select, type SelectOption } from "@/components/mystic/select"

type Plan = "monthly" | "yearly"

const plans: SelectOption<Plan>[] = [
  { value: "monthly", label: "Monthly", description: "Cancel at any time" },
  { value: "yearly", label: "Yearly", description: "Two months free" },
]

/** Asks for a choice on submit, and goes to the field when it is missing. Pass the request as `onSave`. */
export default function SelectFormDemo({
  onSave = () => new Promise((resolve) => setTimeout(resolve, 1500)),
}: {
  onSave?: (plan: Plan) => Promise<unknown>
}) {
  const [plan, setPlan] = React.useState<Plan | null>(null)
  const [error, setError] = React.useState("")
  const [status, setStatus] = React.useState<ButtonStatus>("idle")
  const field = React.useRef<HTMLButtonElement>(null)

  async function submit(event: React.SyntheticEvent) {
    event.preventDefault()
    if (!plan) {
      setError("Choose how you want to pay.")
      field.current?.focus()
      return
    }
    setStatus("loading")
    try {
      await onSave(plan)
      setStatus("success")
    } catch {
      setStatus("error")
    }
    setTimeout(() => setStatus("idle"), 2200)
  }

  return (
    <form
      noValidate
      onSubmit={submit}
      className="grid w-full max-w-md gap-(--mystic-gap)"
    >
      <Select
        ref={field}
        label="Billing"
        options={plans}
        value={plan}
        onValueChange={(value) => {
          setPlan(value)
          setError("")
        }}
        status={error ? "error" : "idle"}
        message={error}
      />
      <Button
        type="submit"
        fullWidth
        status={status}
        loadingText="Saving"
        successText="Plan saved"
        errorText="Could not save"
      >
        Save plan
      </Button>
    </form>
  )
}
