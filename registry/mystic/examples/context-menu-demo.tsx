"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuTrigger,
} from "@/components/mystic/context-menu"
import { DotsIcon } from "@/components/mystic/icons"
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from "@/components/mystic/menu"

type Actions = (action: string, file: string) => void

/** A right click on a row and its button with three dots open the same rows. */
export default function ContextMenuDemo({
  onAction = () => {},
}: {
  onAction?: Actions
}) {
  return (
    <ul className="grid w-full max-w-md">
      {["logo.svg", "cover.png", "notes.md"].map((file) => (
        <ContextMenu key={file}>
          <ContextMenuTrigger
            render={<li />}
            className="flex items-center justify-between gap-3 rounded-(--mystic-radius-control) py-1 ps-4 pe-1 text-sm/5 transition-colors duration-200 data-popup-open:bg-(--mystic-picked)"
          >
            {file}
            <Menu>
              <MenuTrigger
                render={
                  <Button
                    variant="ghost"
                    icon={<DotsIcon />}
                    aria-label={`Actions for ${file}`}
                  />
                }
              />
              <MenuContent align="end">
                <FileActions file={file} onAction={onAction} />
              </MenuContent>
            </Menu>
          </ContextMenuTrigger>
          <ContextMenuContent aria-label={`Actions for ${file}`}>
            <FileActions file={file} onAction={onAction} />
          </ContextMenuContent>
        </ContextMenu>
      ))}
    </ul>
  )
}

/** Written once, used in both menus. */
function FileActions({ file, onAction }: { file: string; onAction: Actions }) {
  return (
    <>
      <MenuItem onClick={() => onAction("open", file)}>Open</MenuItem>
      <MenuItem shortcut="F2" onClick={() => onAction("rename", file)}>
        Rename
      </MenuItem>
      <MenuSeparator />
      <MenuItem variant="danger" onClick={() => onAction("delete", file)}>
        Delete
      </MenuItem>
    </>
  )
}
