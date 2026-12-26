"use client"

import * as React from "react"

import { Button, type ButtonStatus } from "@/components/mystic/button"

/** Runs a task and shows its result in the button. Pass the request as `onSend`. */
export default function ButtonStatusDemo({
  onSend = () => new Promise((resolve) => setTimeout(resolve, 1500)),
}: {
  onSend?: () => Promise<unknown>
}) {
  const [status, setStatus] = React.useState<ButtonStatus>("idle")

  React.useEffect(() => {
    if (status !== "success" && status !== "error") return
    const timer = setTimeout(() => setStatus("idle"), 2200)
    return () => clearTimeout(timer)
  }, [status])

  async function send() {
    setStatus("loading")
    try {
      await onSend()
      setStatus("success")
    } catch {
      setStatus("error")
    }
  }

  return (
    <Button
      fullWidth
      status={status}
      loadingText="Sending"
      successText="Invite sent"
      errorText="Could not send"
      onClick={send}
    >
      Send invite
    </Button>
  )
}
