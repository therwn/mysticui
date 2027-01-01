"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import { CheckboxGroup } from "@/components/mystic/checkbox"
import {
  Popover,
  PopoverActions,
  PopoverBody,
  PopoverContent,
  PopoverTrigger,
} from "@/components/mystic/popover"

const states = [
  { value: "open", label: "Open" },
  { value: "paid", label: "Paid" },
  { value: "overdue", label: "Overdue" },
]

/** A filter. The choices count once Apply is pressed, a click outside drops them. */
export default function PopoverDemo({
  onApply = () => {},
}: {
  onApply?: (states: string[]) => void
}) {
  const [open, setOpen] = React.useState(false)
  const [applied, setApplied] = React.useState<string[]>([])
  const [draft, setDraft] = React.useState<string[]>([])

  function apply(next: string[]) {
    setApplied(next)
    onApply(next)
    setOpen(false)
  }

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (next) setDraft(applied)
      }}
    >
      <PopoverTrigger>
        {applied.length ? `Filter (${applied.length})` : "Filter"}
      </PopoverTrigger>
      <PopoverContent
        title="Filter invoices"
        description="Pick none to see them all."
      >
        <PopoverBody>
          <CheckboxGroup
            className="px-(--mystic-indent)"
            label="Status"
            options={states}
            value={draft}
            onValueChange={setDraft}
          />
        </PopoverBody>
        <PopoverActions>
          <Button variant="secondary" onClick={() => apply([])}>
            Clear
          </Button>
          <Button onClick={() => apply(draft)}>Apply</Button>
        </PopoverActions>
      </PopoverContent>
    </Popover>
  )
}
