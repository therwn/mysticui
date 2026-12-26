"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import {
  Dialog,
  DialogActions,
  DialogClose,
  DialogContent,
} from "@/components/mystic/dialog"
import { DotsIcon } from "@/components/mystic/icons"
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuSub,
  MenuTrigger,
} from "@/components/mystic/menu"

/** What can be done with a project. The last row asks first, in a dialog. */
export default function MenuDemo({
  onAction = () => {},
}: {
  onAction?: (action: string) => void
}) {
  const [deleting, setDeleting] = React.useState(false)

  return (
    <>
      <Menu>
        <MenuTrigger
          render={
            <Button
              variant="secondary"
              icon={<DotsIcon />}
              aria-label="Project options"
            />
          }
        />
        <MenuContent>
          <MenuItem shortcut="F2" onClick={() => onAction("rename")}>
            Rename
          </MenuItem>
          <MenuItem onClick={() => onAction("duplicate")}>Duplicate</MenuItem>
          <MenuSub label="Move to">
            <MenuItem onClick={() => onAction("move:design")}>Design</MenuItem>
            <MenuItem onClick={() => onAction("move:sales")}>Sales</MenuItem>
          </MenuSub>
          <MenuSeparator />
          <MenuItem variant="danger" onClick={() => setDeleting(true)}>
            Delete
          </MenuItem>
        </MenuContent>
      </Menu>

      <Dialog open={deleting} onOpenChange={setDeleting}>
        <DialogContent
          title="Delete this project?"
          description="Its files are removed for everyone. This cannot be undone."
        >
          <DialogActions>
            <DialogClose>Keep it</DialogClose>
            <Button
              variant="danger"
              onClick={() => {
                onAction("delete")
                setDeleting(false)
              }}
            >
              Delete
            </Button>
          </DialogActions>
        </DialogContent>
      </Dialog>
    </>
  )
}
