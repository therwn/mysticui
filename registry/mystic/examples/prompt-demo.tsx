"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import { GlobeIcon } from "@/components/mystic/icons"
import { Prompt } from "@/components/mystic/prompt"

/** The timer stands for the answer. With the AI SDK, busy comes from its status and onStop is its stop. */
export default function PromptDemo() {
  const [busy, setBusy] = React.useState(false)
  const [web, setWeb] = React.useState(false)
  const answer = React.useRef(0)
  React.useEffect(() => () => window.clearTimeout(answer.current), [])

  return (
    <Prompt
      className="w-full max-w-xl"
      label="Ask about this project"
      placeholder="Ask about this project"
      attach
      accept="image/*,.pdf"
      maxFiles={4}
      busy={busy}
      onSend={() => {
        setBusy(true)
        answer.current = window.setTimeout(() => setBusy(false), 4000)
      }}
      onStop={() => {
        window.clearTimeout(answer.current)
        setBusy(false)
      }}
    >
      <Button
        size="sm"
        variant="ghost"
        aria-pressed={web}
        icon={<GlobeIcon />}
        className="aria-pressed:bg-(--mystic-picked)"
        onClick={() => setWeb(!web)}
      >
        Web
      </Button>
    </Prompt>
  )
}
