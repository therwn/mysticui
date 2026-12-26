"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import {
  Dialog,
  DialogActions,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogTrigger,
} from "@/components/mystic/dialog"
import { Input } from "@/components/mystic/input"

/** A form in a dialog. It closes once the name is saved. Pass the request as `onSave`. */
export default function DialogFormDemo({
  onSave = () => new Promise((resolve) => setTimeout(resolve, 1500)),
}: {
  onSave?: (name: string) => Promise<unknown>
}) {
  const [open, setOpen] = React.useState(false)
  const [name, setName] = React.useState("Atlas")
  const [draft, setDraft] = React.useState(name)
  const [missing, setMissing] = React.useState(false)
  const [saving, setSaving] = React.useState(false)
  const [error, setError] = React.useState("")
  const field = React.useRef<HTMLInputElement>(null)

  async function submit(event: React.SyntheticEvent) {
    event.preventDefault()
    if (!draft.trim()) {
      setMissing(true)
      field.current?.focus()
      return
    }
    setError("")
    setSaving(true)
    try {
      await onSave(draft.trim())
      setName(draft.trim())
      setOpen(false)
    } catch {
      setError("The name was not saved. Try again.")
    }
    setSaving(false)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) return
        // Every opening starts from what is saved
        setDraft(name)
        setMissing(false)
        setError("")
      }}
      busy={saving}
    >
      <DialogTrigger>Rename {name}</DialogTrigger>
      <DialogContent
        title="Rename project"
        description="Everyone in the project sees the new name."
      >
        <form noValidate onSubmit={submit}>
          <DialogBody>
            <Input
              ref={field}
              label="Project name"
              autoComplete="off"
              value={draft}
              onValueChange={(value) => {
                setDraft(value)
                setMissing(false)
              }}
              status={missing ? "error" : "idle"}
              message={missing ? "Enter a name." : ""}
            />
          </DialogBody>
          <DialogActions error={error}>
            <DialogClose>Cancel</DialogClose>
            <Button
              type="submit"
              status={saving ? "loading" : "idle"}
              loadingText="Saving"
            >
              Save name
            </Button>
          </DialogActions>
        </form>
      </DialogContent>
    </Dialog>
  )
}
