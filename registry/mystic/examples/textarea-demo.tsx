"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import { Textarea } from "@/components/mystic/textarea"

const LIMIT = 160

export default function TextareaDemo() {
  const [bio, setBio] = React.useState("")
  const [error, setError] = React.useState("")
  const field = React.useRef<HTMLTextAreaElement>(null)

  return (
    <form
      noValidate
      className="grid w-full max-w-md gap-(--mystic-gap)"
      onSubmit={(event) => {
        event.preventDefault()
        const over = bio.length - LIMIT
        const problem = !bio.trim()
          ? "Write a sentence or two."
          : over > 0
            ? `Shorten it by ${over} characters.`
            : ""
        setError(problem)
        if (problem) field.current?.focus()
      }}
    >
      <Textarea
        ref={field}
        label="About you"
        placeholder="What do you work on?"
        limit={LIMIT}
        value={bio}
        onValueChange={(next) => {
          setBio(next)
          setError("")
        }}
        status={error ? "error" : "idle"}
        message={error || "Shown below your name."}
      />
      <Button type="submit" fullWidth>
        Save
      </Button>
    </form>
  )
}
