"use client"

import * as React from "react"

import { ActionRow } from "@/components/mystic/action-row"
import { Button } from "@/components/mystic/button"
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
  type PopoverContentProps,
} from "@/components/mystic/popover"

type ConfirmPopoverProps = Pick<PopoverContentProps, "side" | "align"> & {
  /** The question, with the thing in it: "Delete “Spring catalog”?" */
  title: React.ReactNode
  /** What cannot be undone, or what happens to the rest. */
  description?: React.ReactNode
  /** The verb of the question, such as "Delete". Never "Yes" or "OK". */
  confirm: React.ReactNode
  /**
   * What it does. Return the promise and the button waits for it. Return a sentence when it did not work: "This file
   * is open somewhere else."
   */
  onConfirm: () => void | string | Promise<void | string>
  cancel?: React.ReactNode
  /** Shown when the promise was rejected. */
  errorText?: React.ReactNode
  /** Red for what is gone afterwards, or the plain main button. */
  tone?: "danger" | "primary"
  /** Applies to the popover, for example its width. */
  className?: string
  /** One Button. It opens the question instead of doing it. */
  children: React.ReactElement
}

/** Asks once more, right where somebody pressed. For what can be done again with one press, ask nothing. */
function ConfirmPopover({
  title,
  description,
  confirm,
  onConfirm,
  cancel = "Cancel",
  errorText = "That did not work. Try again.",
  tone = "danger",
  side,
  align = "end",
  className,
  children,
}: ConfirmPopoverProps) {
  const [open, setOpen] = React.useState(false)
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState<React.ReactNode>(null)
  const safe = React.useRef<HTMLButtonElement>(null)

  async function go() {
    setError(null)
    try {
      const answer = onConfirm()
      if (answer instanceof Promise) setBusy(true)
      const refusal = await answer
      if (refusal) setError(refusal)
      else setOpen(false)
    } catch (reason) {
      setError(errorText)
      // Nobody else would hear of it
      console.error(reason)
    }
    setBusy(false)
  }

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        // What is on its way cannot be called back by a press beside it
        if (busy) return
        if (next) setError(null)
        setOpen(next)
      }}
    >
      <PopoverTrigger render={children} />
      <PopoverContent
        role="alertdialog"
        title={title}
        description={description}
        side={side}
        align={align}
        className={className}
        // Enter, pressed once too often, does nothing bad
        initialFocus={safe}
      >
        <ActionRow
          error={error}
          shakes="[data-slot=popover]"
          className="mt-(--mystic-pad) grid-cols-2"
        >
          <PopoverClose ref={safe} disabled={busy}>
            {cancel}
          </PopoverClose>
          <Button
            variant={tone}
            status={busy ? "loading" : "idle"}
            onClick={go}
          >
            {confirm}
          </Button>
        </ActionRow>
      </PopoverContent>
    </Popover>
  )
}

export { ConfirmPopover, type ConfirmPopoverProps }
