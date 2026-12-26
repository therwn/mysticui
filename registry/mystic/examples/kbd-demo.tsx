"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import { Kbd } from "@/components/mystic/kbd"
import { Textarea } from "@/components/mystic/textarea"

/** The keys in the button do the same as the button, also while someone writes. */
export default function KbdDemo({
  onSend = () => {},
}: {
  onSend?: (note: string) => void
}) {
  const [note, setNote] = React.useState("")

  function send() {
    if (!note.trim()) return
    onSend(note.trim())
    setNote("")
  }

  return (
    <div className="grid w-full max-w-md justify-items-end gap-(--mystic-gap)">
      <Textarea
        className="w-full"
        label="Note for the team"
        value={note}
        onValueChange={setNote}
      />
      <Button onClick={send}>
        Send
        <Kbd
          aria-hidden="true"
          keys="mod+enter"
          onPress={send}
          className="pointer-coarse:hidden"
        />
      </Button>
    </div>
  )
}
