"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import { RelativeTime } from "@/components/mystic/relative-time"

/** When something was saved. It goes on by itself. */
export default function RelativeTimeDemo() {
  const [saved, setSaved] = React.useState("2026-01-15T09:30:00Z")

  return (
    <div className="flex items-center gap-4 text-sm/5">
      <Button onClick={() => setSaved(new Date().toISOString())}>Save</Button>
      <p className="text-mystic-mute">
        Saved <RelativeTime at={saved} />
      </p>
    </div>
  )
}
