"use client"

import * as React from "react"

import { Alert } from "@/components/mystic/alert"
import { Button, type ButtonStatus } from "@/components/mystic/button"

/** The alert stays in place and only changes `open`, so it can make its room and give it back. */
export default function AlertDemo() {
  const [failed, setFailed] = React.useState(true)
  const [status, setStatus] = React.useState<ButtonStatus>("idle")
  const timer = React.useRef(0)
  React.useEffect(() => () => clearTimeout(timer.current), [])

  function retry() {
    setStatus("loading")
    timer.current = window.setTimeout(() => {
      setStatus("idle")
      setFailed(false)
    }, 1200)
  }

  return (
    <div className="grid w-full max-w-md gap-(--mystic-gap)">
      <Alert
        open={failed}
        tone="error"
        title="Payment didn’t go through"
        action={
          <Button
            size="sm"
            variant="secondary"
            status={status}
            loadingText="Trying"
            onClick={retry}
          >
            Try again
          </Button>
        }
      >
        Your bank declined the card ending in 4242.
      </Alert>
      <Alert title="You’re on the free plan">
        Projects stay open for 30 days.
      </Alert>
    </div>
  )
}
