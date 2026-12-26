"use client"

import * as React from "react"

import { InlineEdit } from "@/components/mystic/inline-edit"

/** The head of a project. `rename` gives back a sentence if the name is taken. */
export default function InlineEditDemo({
  rename,
  describe,
}: {
  rename: (name: string) => Promise<string | void>
  describe: (text: string) => Promise<void>
}) {
  const [name, setName] = React.useState("Harbor redesign")

  return (
    <header className="grid w-full max-w-2xl gap-2">
      <h1 className="text-2xl/8 font-semibold tracking-tight">
        <InlineEdit
          label="Project name"
          required
          maxLength={60}
          value={name}
          onSave={async (next) => {
            const problem = await rename(next)
            if (!problem) setName(next)
            return problem
          }}
        />
      </h1>
      <InlineEdit
        multiline
        label="Description"
        placeholder="Add a description"
        className="text-mystic-mute"
        onSave={describe}
      />
    </header>
  )
}
