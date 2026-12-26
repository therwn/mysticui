"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import { Progress } from "@/components/mystic/progress"

const total = 40

/** Counts up by itself here. Set `done` from your own upload instead. */
export default function ProgressDemo() {
  const [done, setDone] = React.useState(0)
  const [running, setRunning] = React.useState(false)
  const finished = done === total

  React.useEffect(() => {
    if (!running || finished) return
    const timer = setInterval(
      () => setDone((now) => Math.min(now + 5, total)),
      500
    )
    return () => clearInterval(timer)
  }, [running, finished])

  return (
    <div className="grid w-full max-w-md justify-items-start gap-4">
      <Progress
        className="w-full"
        shape="upload"
        label={finished ? "Files uploaded" : "Uploading files"}
        value={done}
        max={total}
        format={(value, max) => `${value} of ${max} files`}
        status={finished ? "success" : "idle"}
      />
      <Button
        size="sm"
        variant="secondary"
        disabled={running && !finished}
        focusableWhenDisabled
        onClick={() => {
          setDone(0)
          setRunning(true)
        }}
      >
        {finished ? "Upload again" : "Upload"}
      </Button>
    </div>
  )
}
