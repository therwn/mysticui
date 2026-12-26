"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import { Input } from "@/components/mystic/input"
import { PasswordField } from "@/components/mystic/password-field"

/** A new account. The email counts as something that is easy to guess. */
export default function PasswordFieldDemo({
  signUp,
}: {
  signUp: (email: string, password: string) => Promise<{ error?: string }>
}) {
  const [email, setEmail] = React.useState("")
  const [error, setError] = React.useState("")
  const [pending, setPending] = React.useState(false)

  return (
    <form
      noValidate
      className="grid w-full max-w-md gap-(--mystic-gap)"
      onSubmit={async (event) => {
        event.preventDefault()
        const password = String(
          new FormData(event.currentTarget).get("password")
        )
        if (password.length < 10) return setError("Use at least 10 characters.")
        setPending(true)
        const { error = "" } = await signUp(email, password)
        setPending(false)
        setError(error)
      }}
    >
      <Input
        type="email"
        name="email"
        label="Email"
        autoComplete="username"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
      />
      <PasswordField
        name="password"
        label="New password"
        strength
        avoid={[email]}
        status={error ? "error" : "idle"}
        message={error || "At least 10 characters. A few words work well."}
        onValueChange={() => setError("")}
      />
      <Button
        type="submit"
        fullWidth
        status={pending ? "loading" : "idle"}
        loadingText="Creating account"
      >
        Create account
      </Button>
    </form>
  )
}
