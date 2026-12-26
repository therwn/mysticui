"use client"

import { CopyButton } from "@/components/mystic/copy-button"

/** A link that can be read, and copied with the button beside it. */
export default function CopyButtonDemo({
  link = "https://example.com/invite/k3v9",
}: {
  link?: string
}) {
  return (
    <div className="flex max-w-md items-center gap-2 text-sm/5">
      <span className="min-w-0 truncate text-mystic-mute">{link}</span>
      <CopyButton text={link} label="Copy link" />
    </div>
  )
}
