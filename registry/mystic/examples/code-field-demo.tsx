"use client"

import * as React from "react"

import { CodeField } from "@/components/mystic/code-field"
import type { FieldStatus } from "@/components/mystic/field"

const messages = {
  idle: "We sent it to dana@studio.co.",
  loading: "Checking the code",
  success: "That’s it. Signing you in.",
  error: "That code doesn’t match. Try 123456.",
}

export default function CodeFieldDemo() {
  const [code, setCode] = React.useState("")
  const [status, setStatus] = React.useState<FieldStatus>("idle")
  const timer = React.useRef(0)
  React.useEffect(() => () => clearTimeout(timer.current), [])

  function check(code: string) {
    setStatus("loading")
    // Ask your server here
    timer.current = window.setTimeout(
      () => setStatus(code === "123456" ? "success" : "error"),
      1500
    )
  }

  return (
    <CodeField
      label="Code from the email"
      groupSize={3}
      value={code}
      onValueChange={(code) => {
        setCode(code)
        setStatus("idle")
      }}
      onComplete={check}
      status={status}
      message={messages[status]}
    />
  )
}
