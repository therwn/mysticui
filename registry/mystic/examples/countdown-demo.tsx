"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import { Countdown } from "@/components/mystic/countdown"

/** A code can be sent again after half a minute. The moment is held, not the seconds. */
export default function CountdownDemo() {
  const [until, setUntil] = React.useState<number | null>(null)

  return (
    <Button
      variant="secondary"
      disabled={until !== null}
      onClick={() => setUntil(Date.now() + 30_000)}
      className="min-w-48"
    >
      {until ? (
        <span className="inline-flex gap-1">
          Send again in
          <Countdown
            variant="line"
            units={["minutes", "seconds"]}
            until={until}
            onEnd={() => setUntil(null)}
          />
        </span>
      ) : (
        "Send the code again"
      )}
    </Button>
  )
}
