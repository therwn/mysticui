"use client"

import * as React from "react"

import { Answer } from "@/components/mystic/answer"
import { Thinking } from "@/components/mystic/thinking"

const steps = [
  { label: "Reading the floor plan", detail: "4 pages, 2 of them drawings" },
  { label: "Looking for walls that carry weight", detail: "W-12 is not one" },
  { label: "Checking where the beams lie" },
]

/** The timer stands for the model. The thought stays above its answer when it is done. */
export default function ThinkingDemo() {
  const [at, setAt] = React.useState(0)
  const active = at <= steps.length

  React.useEffect(() => {
    if (!active) return
    const timer = window.setTimeout(() => setAt(at + 1), 1400)
    return () => window.clearTimeout(timer)
  }, [active, at])

  return (
    <div className="grid w-full max-w-2xl grid-cols-[minmax(0,1fr)] gap-2">
      <Thinking active={active} steps={steps.slice(0, at)} />
      {active ? null : (
        <Answer text="Yes, that wall can go. It carries **no weight**." />
      )}
    </div>
  )
}
