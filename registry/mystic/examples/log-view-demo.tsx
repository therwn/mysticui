"use client"

import { Badge } from "@/components/mystic/badge"
import { LogView } from "@/components/mystic/log-view"

export default function LogViewDemo() {
  return (
    <LogView
      label="Build"
      detail={<Badge tone="success">Done</Badge>}
      className="max-w-lg"
      lines={[
        { time: "14:02:07", text: "Installing 214 packages" },
        { time: "14:02:10", text: "Installed in 3.1 s", level: "success" },
        { time: "14:02:11", text: "Compiling /harbor" },
        {
          time: "14:02:12",
          text: "Picture without a size in app/boats/page.tsx:42",
          level: "warning",
        },
        { time: "14:02:19", text: "38 pages written", level: "success" },
      ]}
    />
  )
}
