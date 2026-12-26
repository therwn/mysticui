"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import { EmojiPicker } from "@/components/mystic/emoji-picker"
import { Textarea } from "@/components/mystic/textarea"

/** Puts the sign where the cursor is. */
export default function EmojiPickerDemo() {
  const field = React.useRef<HTMLTextAreaElement>(null)
  const [text, setText] = React.useState("")

  function add(sign: string) {
    const at = field.current?.selectionStart ?? text.length
    setText(text.slice(0, at) + sign + text.slice(at))
  }

  return (
    <div className="grid w-full max-w-md gap-2">
      <Textarea
        ref={field}
        label="Message"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <div className="flex justify-between">
        <EmojiPicker onSelect={add} />
        <Button>Send</Button>
      </div>
    </div>
  )
}
