"use client"

import * as React from "react"

import { Breadcrumb } from "@/components/mystic/breadcrumb"
import { Button } from "@/components/mystic/button"

const folders = ["Files", "Clients", "Harbor House", "Brand", "Photos"]

/** Folders inside one view. In a page for each folder, the items get an href instead of onClick. */
export default function BreadcrumbDemo() {
  const [depth, setDepth] = React.useState(3)
  const next = folders[depth]

  return (
    <div className="grid w-full max-w-md justify-items-start gap-6">
      <Breadcrumb
        className="w-full"
        items={folders.slice(0, depth).map((label, index) => ({
          label,
          onClick: () => setDepth(index + 1),
        }))}
      />
      <Button
        variant="secondary"
        disabled={!next}
        onClick={() => setDepth(depth + 1)}
      >
        {next ? `Open ${next}` : "Nothing deeper"}
      </Button>
    </div>
  )
}
