"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import { ConfirmPopover } from "@/components/mystic/confirm-popover"
import { TrashIcon } from "@/components/mystic/icons"

/** Replace it with your own request. A rejected promise shows the error text. */
const deleteFile = () => new Promise<void>((done) => setTimeout(done, 900))

export default function ConfirmPopoverDemo() {
  const [gone, setGone] = React.useState(false)
  if (gone)
    return (
      <Button variant="secondary" onClick={() => setGone(false)}>
        Bring it back
      </Button>
    )

  return (
    <ConfirmPopover
      title="Delete “Contract.pdf”?"
      description="It is gone for everybody, and cannot be brought back."
      confirm="Delete"
      onConfirm={async () => {
        await deleteFile()
        setGone(true)
      }}
    >
      <Button variant="secondary" icon={<TrashIcon />}>
        Delete
      </Button>
    </ConfirmPopover>
  )
}
