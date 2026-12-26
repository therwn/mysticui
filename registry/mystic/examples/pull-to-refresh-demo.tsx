"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import { PullToRefresh } from "@/components/mystic/pull-to-refresh"
import { RetryIcon } from "@/components/mystic/icons"

export default function PullToRefreshDemo() {
  const [rows, setRows] = React.useState(["Paid.", "Lunch at one."])

  async function refresh() {
    // Your request goes here
    await new Promise((resolve) => setTimeout(resolve, 1200))
    setRows((rows) => ["The pier is open again.", ...rows])
  }

  return (
    <PullToRefresh onRefresh={refresh} className="w-full max-w-sm">
      <Button icon={<RetryIcon />} onClick={refresh}>
        Refresh
      </Button>
      <ul className="pt-3 text-sm/5">
        {rows.map((row, index) => (
          <li key={rows.length - index} className="py-2.5">
            {row}
          </li>
        ))}
      </ul>
    </PullToRefresh>
  )
}
