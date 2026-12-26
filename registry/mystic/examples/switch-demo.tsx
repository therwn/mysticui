"use client"

import * as React from "react"

import { Switch, type SwitchStatus } from "@/components/mystic/switch"

// Stands in for your own request
const save = (on: boolean) =>
  new Promise<void>((resolve) => setTimeout(resolve, on ? 900 : 700))

export default function SwitchDemo() {
  const [email, setEmail] = React.useState(true)
  const [status, setStatus] = React.useState<SwitchStatus>("idle")

  async function change(next: boolean) {
    setEmail(next)
    setStatus("loading")
    try {
      await save(next)
      setStatus("idle")
    } catch {
      setEmail(!next)
      setStatus("error")
    }
  }

  return (
    <div className="w-full max-w-md">
      <Switch
        label="Email notifications"
        description="When someone mentions you"
        checked={email}
        onCheckedChange={change}
        status={status}
        message={status === "error" ? "Not saved. Try again in a moment." : null}
      />
      <Switch label="Compact view" />
    </div>
  )
}
