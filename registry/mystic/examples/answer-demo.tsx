"use client"

import * as React from "react"

import { Answer } from "@/components/mystic/answer"
import { Button } from "@/components/mystic/button"
import { RetryIcon } from "@/components/mystic/icons"

const whole = `Yes, that wall can go. It carries **no weight**: the beams above it run the other way.

1. Switch off the circuit for the kitchen. Two cables run through the wall, \`E4\` and \`E5\`.
2. Let the engineer confirm it on site. That takes a morning.`

/** The timer stands for the model. With the AI SDK, text and streaming come from the part of the message. */
export default function AnswerDemo() {
  const [end, setEnd] = React.useState(0)
  const streaming = end < whole.length

  React.useEffect(() => {
    if (!streaming) return
    const timer = window.setTimeout(() => setEnd(end + 18), 120)
    return () => window.clearTimeout(timer)
  }, [end, streaming])

  return (
    <Answer
      className="w-full max-w-2xl"
      text={whole.slice(0, end)}
      streaming={streaming}
      actions={
        <Button
          size="sm"
          variant="ghost"
          aria-label="Answer again"
          className="text-mystic-mute hover:text-mystic-ink"
          icon={<RetryIcon />}
          onClick={() => setEnd(0)}
        />
      }
    />
  )
}
