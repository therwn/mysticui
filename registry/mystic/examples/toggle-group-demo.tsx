"use client"

import * as React from "react"

import { BoldIcon, ItalicIcon, UnderlineIcon } from "@/components/mystic/icons"
import { ToggleGroup } from "@/components/mystic/toggle-group"

export default function ToggleGroupDemo() {
  const [period, setPeriod] = React.useState("week")
  const [marks, setMarks] = React.useState<string[]>(["bold", "italic"])

  return (
    <div className="grid justify-items-center gap-6">
      <ToggleGroup
        label="Period"
        options={[
          { value: "day", label: "Day" },
          { value: "week", label: "Week" },
          { value: "month", label: "Month" },
        ]}
        value={period}
        onValueChange={setPeriod}
      />
      <ToggleGroup
        multiple
        iconOnly
        label="Text style"
        options={[
          { value: "bold", label: "Bold", icon: <BoldIcon /> },
          { value: "italic", label: "Italic", icon: <ItalicIcon /> },
          { value: "underline", label: "Underline", icon: <UnderlineIcon /> },
        ]}
        value={marks}
        onValueChange={setMarks}
      />
    </div>
  )
}
