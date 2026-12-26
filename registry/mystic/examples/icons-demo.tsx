"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import {
  BellIcon,
  CopyIcon,
  playIcon,
  ShareIcon,
  TrashIcon,
} from "@/components/mystic/icons"
import { Switch } from "@/components/mystic/switch"

/** A toolbar whose icons move, until the switch below tells them to stay still. */
export default function IconsDemo({
  onAction = () => {},
}: {
  onAction?: (action: string) => void
}) {
  const [moving, setMoving] = React.useState(true)
  const bell = React.useRef<HTMLSpanElement>(null)

  return (
    <div
      data-icons={moving ? "animate" : "static"}
      className="grid w-full max-w-sm gap-6"
    >
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          icon={<CopyIcon />}
          aria-label="Copy"
          onClick={() => onAction("copy")}
        />
        <Button
          variant="ghost"
          icon={<ShareIcon />}
          aria-label="Share"
          onClick={() => onAction("share")}
        />
        <Button
          variant="ghost"
          icon={<TrashIcon />}
          aria-label="Delete"
          onClick={() => onAction("delete")}
        />
        <span ref={bell} className="ms-auto text-mystic-mute">
          <BellIcon />
        </span>
        <Button
          variant="secondary"
          className="ms-3"
          onClick={() => playIcon(bell.current)}
        >
          Ring
        </Button>
      </div>
      <Switch label="Icons move" checked={moving} onCheckedChange={setMoving} />
    </div>
  )
}
