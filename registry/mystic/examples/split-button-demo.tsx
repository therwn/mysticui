"use client"

import * as React from "react"

import type { ButtonStatus } from "@/components/mystic/button"
import { MenuItem } from "@/components/mystic/menu"
import { SplitButton } from "@/components/mystic/split-button"

/** Publishing at once is the usual way. The others are behind the arrow. */
export default function SplitButtonDemo({
  publish,
  onSchedule = () => {},
  onSaveDraft = () => {},
}: {
  publish: () => Promise<unknown>
  onSchedule?: () => void
  onSaveDraft?: () => void
}) {
  const [status, setStatus] = React.useState<ButtonStatus>("idle")

  return (
    <SplitButton
      status={status}
      loadingText="Publishing"
      successText="Published"
      errorText="Couldn’t publish"
      onClick={async () => {
        setStatus("loading")
        setStatus(
          await publish().then(
            () => "success" as const,
            () => "error" as const
          )
        )
      }}
      menuLabel="More ways to publish"
      menu={
        <>
          <MenuItem onClick={onSchedule}>Schedule for later</MenuItem>
          <MenuItem onClick={onSaveDraft}>Save as draft</MenuItem>
        </>
      }
    >
      Publish
    </SplitButton>
  )
}
