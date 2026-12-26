"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import { CodeBlock } from "@/components/mystic/code-block"

const steps = [
  {
    label: "Next: wait for it",
    code: `
export function Save() {
  return <Button onClick={save}>Save</Button>
}`,
  },
  {
    label: "Start again",
    code: `
export function Save() {
  const [status, setStatus] = useState("idle")

  return (
    <Button status={status} onClick={save}>Save</Button>
  )
}`,
    marked: 2,
  },
]

/** Walks through code. It is one CodeBlock all along, so the lines can move to their new place. */
export default function CodeBlockDemo() {
  const [step, setStep] = React.useState(0)
  const { label, ...shown } = steps[step]

  return (
    <div className="grid w-full max-w-xl justify-items-start gap-(--mystic-gap)">
      <CodeBlock
        title="save.tsx"
        language="tsx"
        lineNumbers
        className="w-full"
        {...shown}
      />
      <Button
        size="sm"
        variant="secondary"
        onClick={() => setStep((step + 1) % steps.length)}
      >
        {label}
      </Button>
    </div>
  )
}
