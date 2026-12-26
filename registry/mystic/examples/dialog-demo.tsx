"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import {
  Dialog,
  DialogActions,
  DialogClose,
  DialogContent,
  DialogTrigger,
} from "@/components/mystic/dialog"

/** Asks before something that is hard to undo. Pass the request as `onDelete`. */
export default function DialogDemo({
  onDelete = () => new Promise((resolve) => setTimeout(resolve, 1500)),
}: {
  onDelete?: () => Promise<unknown>
}) {
  const [open, setOpen] = React.useState(false)
  const [deleting, setDeleting] = React.useState(false)
  const [error, setError] = React.useState("")

  async function confirm() {
    setError("")
    setDeleting(true)
    try {
      await onDelete()
      setOpen(false)
    } catch {
      setError("The project was not deleted. Check your connection and try again.")
    }
    setDeleting(false)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (next) setError("")
      }}
      busy={deleting}
    >
      <DialogTrigger render={<Button variant="danger" />}>
        Delete project
      </DialogTrigger>
      <DialogContent
        title="Delete this project?"
        description="Its files and history are removed for everyone. This cannot be undone."
      >
        <DialogActions error={error}>
          <DialogClose>Keep it</DialogClose>
          <Button
            variant="danger"
            status={deleting ? "loading" : "idle"}
            loadingText="Deleting"
            onClick={confirm}
          >
            {error ? "Try again" : "Delete"}
          </Button>
        </DialogActions>
      </DialogContent>
    </Dialog>
  )
}
