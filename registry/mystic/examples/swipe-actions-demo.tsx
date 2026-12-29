"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import { Card } from "@/components/mystic/card"
import { DotsIcon, StarIcon, TrashIcon } from "@/components/mystic/icons"
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
} from "@/components/mystic/menu"
import { SwipeActions } from "@/components/mystic/swipe-actions"
import { toast } from "@/components/mystic/toast"

const mails = [
  { id: "plan", from: "Ada Yılmaz", text: "The new floor plan is ready" },
  { id: "call", from: "Jorin Falk", text: "Can we move the call to four?" },
  { id: "photos", from: "Mira Costa", text: "Photos from the opening" },
]

/** Pull a row aside, or use the menu at its end: both do the same. Needs the Toaster in the layout. */
export default function SwipeActionsDemo({
  onStar = () => {},
}: {
  onStar?: (id: string) => void
}) {
  const [rows, setRows] = React.useState(mails)
  // One for this list, so an old Undo never brings back more than it says. It goes with the list
  const undo = React.useId()
  React.useEffect(() => () => toast.dismiss(undo), [undo])

  function remove(id: string) {
    const before = rows
    setRows(rows.filter((row) => row.id !== id))
    toast("Message deleted", {
      id: undo,
      action: { label: "Undo", onClick: () => setRows(before) },
    })
  }

  return (
    <Card className="w-full max-w-md">
      <ul className="grid gap-1 p-2">
        {rows.map(({ id, from, text }) => (
          <li key={id}>
            <SwipeActions
              full
              end={[
                {
                  label: "Star",
                  icon: <StarIcon />,
                  onSelect: () => onStar(id),
                },
                {
                  label: "Delete",
                  icon: <TrashIcon />,
                  tone: "danger",
                  onSelect: () => remove(id),
                },
              ]}
            >
              <div className="flex items-center gap-3 py-2 ps-3 pe-1 text-sm/5">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{from}</p>
                  <p className="truncate text-mystic-mute">{text}</p>
                </div>
                <Menu>
                  <MenuTrigger
                    render={
                      <Button
                        size="sm"
                        variant="ghost"
                        icon={<DotsIcon />}
                        aria-label={`More for ${from}`}
                      />
                    }
                  />
                  <MenuContent align="end">
                    <MenuItem icon={<StarIcon />} onClick={() => onStar(id)}>
                      Star
                    </MenuItem>
                    <MenuItem
                      icon={<TrashIcon />}
                      variant="danger"
                      onClick={() => remove(id)}
                    >
                      Delete
                    </MenuItem>
                  </MenuContent>
                </Menu>
              </div>
            </SwipeActions>
          </li>
        ))}
      </ul>
    </Card>
  )
}
