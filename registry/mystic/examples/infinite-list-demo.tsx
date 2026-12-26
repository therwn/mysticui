"use client"

import * as React from "react"

import { InfiniteList } from "@/components/mystic/infinite-list"

export default function InfiniteListDemo() {
  const [rows, setRows] = React.useState(20)
  return (
    <InfiniteList
      label="Notes"
      hasMore={rows < 60}
      onMore={async () => {
        // Your request goes here
        await new Promise((resolve) => setTimeout(resolve, 800))
        setRows((rows) => rows + 20)
      }}
      className="max-w-md"
    >
      {Array.from({ length: rows }, (_, index) => (
        <li key={index} className="px-(--mystic-pad) py-2.5 text-sm/5">
          Note {index + 1}
        </li>
      ))}
    </InfiniteList>
  )
}
