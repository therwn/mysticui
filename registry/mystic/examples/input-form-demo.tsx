"use client"

import * as React from "react"

import { Button, type ButtonStatus } from "@/components/mystic/button"
import { Input } from "@/components/mystic/input"

/** A one-field form: checks the address on leave and on submit. Pass the request as `onInvite`. */
export default function InputFormDemo({
  onInvite = () => new Promise((resolve) => setTimeout(resolve, 1500)),
}: {
  onInvite?: (email: string) => Promise<unknown>
}) {
  const [email, setEmail] = React.useState("")
  const [error, setError] = React.useState("")
  const [status, setStatus] = React.useState<ButtonStatus>("idle")
  const input = React.useRef<HTMLInputElement>(null)

  function check() {
    const problem = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())
      ? ""
      : "Write the full address, like name@company.com"
    setError(problem)
    return !problem
  }

  async function submit(event: React.SyntheticEvent) {
    event.preventDefault()
    if (!check()) return input.current?.focus()
    setStatus("loading")
    try {
      await onInvite(email.trim())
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
      <Input
        ref={input}
        label="Work email"
        type="email"
        autoComplete="email"
        placeholder="name@company.com"
        value={email}
        onValueChange={(value) => {
          setEmail(value)
          setError("")
        }}
        onBlur={() => {
          if (email) check()
        }}
        status={error ? "error" : "idle"}
        message={error}
      />
      <Button
        type="submit"
        fullWidth
        status={status}
        loadingText="Sending"
        successText="Invite sent"
        errorText="Could not send"
      >
        Send invite
      </Button>
    </form>
  )
}
