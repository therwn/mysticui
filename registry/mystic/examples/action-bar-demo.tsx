"use client"

import * as React from "react"

import { ActionBar } from "@/components/mystic/action-bar"
import { Button } from "@/components/mystic/button"
import { Card } from "@/components/mystic/card"
import { CheckboxGroup } from "@/components/mystic/checkbox"
import { DownloadIcon, TrashIcon } from "@/components/mystic/icons"
import { toast } from "@/components/mystic/toast"

const files = [
  { value: "plan", label: "Floor plan.pdf", description: "2.4 MB" },
  { value: "contract", label: "Contract.pdf", description: "310 KB" },
  { value: "photos", label: "Photos.zip", description: "48 MB" },
  { value: "invoice", label: "Invoice March.pdf", description: "96 KB" },
]

/** Files that are deleted together. It can be undone, so it does not ask. */
export default function ActionBarDemo({
  onDownload = () => {},
}: {
  onDownload?: (ids: string[]) => void
}) {
  const [rows, setRows] = React.useState(files)
  const [chosen, setChosen] = React.useState<string[]>([])
  // One for this list, so an old Undo never brings back more than it says. It goes with the list
  const undo = React.useId()
  React.useEffect(() => () => toast.dismiss(undo), [undo])

  function remove() {
    const before = rows
    setRows(rows.filter((file) => !chosen.includes(file.value)))
    setChosen([])
    toast(chosen.length === 1 ? "File deleted" : "Files deleted", {
      id: undo,
      action: { label: "Undo", onClick: () => setRows(before) },
    })
  }

  return (
    <div className="w-full max-w-md pb-20">
      <Card>
        <CheckboxGroup
          label="Files"
          className="px-(--mystic-indent)"
          options={rows}
          value={chosen}
          onValueChange={setChosen}
        />
      </Card>
      <ActionBar count={chosen.length} onClear={() => setChosen([])}>
        <Button
          size="sm"
          variant="ghost"
          icon={<DownloadIcon />}
          onClick={() => {
            onDownload(chosen)
            setChosen([])
          }}
        >
          Download
        </Button>
        <Button
          size="sm"
          variant="danger"
          icon={<TrashIcon />}
          onClick={remove}
        >
          Delete
        </Button>
      </ActionBar>
    </div>
  )
}
