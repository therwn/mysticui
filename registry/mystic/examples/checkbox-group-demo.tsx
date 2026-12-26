"use client"

import * as React from "react"

import { Checkbox, CheckboxGroup } from "@/components/mystic/checkbox"

const events = [
  { value: "mention", label: "Someone mentions me" },
  { value: "reply", label: "Someone replies to me" },
  { value: "digest", label: "Weekly digest", description: "Every Monday morning" },
]
const files = ["Contract.pdf", "Offer.pdf", "Notes.txt"]

export default function CheckboxGroupDemo() {
  const [chosen, setChosen] = React.useState<string[]>(["mention"])
  const [picked, setPicked] = React.useState<string[]>(["Offer.pdf"])

  return (
    <div className="grid w-full max-w-md gap-8">
      <CheckboxGroup
        label="Send me an email when"
        options={events}
        value={chosen}
        onValueChange={setChosen}
      />

      {/* Select all */}
      <div>
        <Checkbox
          label="All files"
          checked={picked.length === files.length}
          indeterminate={picked.length > 0 && picked.length < files.length}
          onCheckedChange={(all) => setPicked(all ? files : [])}
        />
        <div className="ps-9">
          {files.map((file) => (
            <Checkbox
              key={file}
              label={file}
              checked={picked.includes(file)}
              onCheckedChange={(on) =>
                setPicked(
                  on ? [...picked, file] : picked.filter((item) => item !== file)
                )
              }
            />
          ))}
        </div>
      </div>
    </div>
  )
}
