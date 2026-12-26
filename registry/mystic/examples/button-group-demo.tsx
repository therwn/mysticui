"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import { ButtonGroup } from "@/components/mystic/button-group"
import { MinusIcon, PlusIcon } from "@/components/mystic/icons"

/** Smaller, back to the start, larger. */
export default function ButtonGroupDemo() {
  const [zoom, setZoom] = React.useState(100)

  return (
    <ButtonGroup label="Zoom">
      <Button
        variant="secondary"
        icon={<MinusIcon />}
        aria-label="Smaller"
        disabled={zoom <= 50}
        onClick={() => setZoom(zoom - 25)}
      />
      <Button
        variant="secondary"
        aria-label={`${zoom}%, back to 100%`}
        className="w-20 tabular-nums"
        onClick={() => setZoom(100)}
      >
        {zoom}%
      </Button>
      <Button
        variant="secondary"
        icon={<PlusIcon />}
        aria-label="Larger"
        disabled={zoom >= 200}
        onClick={() => setZoom(zoom + 25)}
      />
    </ButtonGroup>
  )
}
