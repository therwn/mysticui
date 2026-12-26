"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import { Card } from "@/components/mystic/card"
import { ColorPicker } from "@/components/mystic/color-picker"
import { Input } from "@/components/mystic/input"

const brand = [
  { value: "#1d3a5f", label: "Harbor" },
  { value: "#3b82f6", label: "Sky" },
  { value: "#0f9d8a", label: "Lagoon" },
  { value: "#f2b84b", label: "Lamp" },
  { value: "#e2604a", label: "Brick" },
  { value: "#7a5af0", label: "Dusk" },
]

/** A label for projects, with a name and a color. */
export default function ColorPickerDemo({
  onSave = () => {},
}: {
  onSave?: (label: { name: string; color: string }) => void
}) {
  return (
    <Card title="New label" className="w-full max-w-sm">
      <form
        className="grid gap-(--mystic-gap)"
        onSubmit={(event) => {
          event.preventDefault()
          const data = new FormData(event.currentTarget)
          onSave({
            name: String(data.get("name")),
            color: String(data.get("color")),
          })
        }}
      >
        <Input label="Name" name="name" defaultValue="Renovation" />
        <ColorPicker
          label="Color"
          name="color"
          defaultValue="#0f9d8a"
          swatches={brand}
        />
        <Button type="submit" fullWidth>
          Add label
        </Button>
      </form>
    </Card>
  )
}
