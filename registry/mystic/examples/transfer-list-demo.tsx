"use client"

import * as React from "react"

import { TransferList } from "@/components/mystic/transfer-list"

const columns = [
  { value: "name", label: "Name", disabled: true },
  { value: "email", label: "Email" },
  { value: "phone", label: "Phone" },
  { value: "company", label: "Company" },
  { value: "plan", label: "Plan" },
]

export default function TransferListDemo() {
  const [chosen, setChosen] = React.useState(["name", "email"])

  return (
    <TransferList
      label="Columns"
      chosenLabel="In the export"
      options={columns}
      value={chosen}
      onValueChange={setChosen}
      rows={5}
      className="max-w-xl"
    />
  )
}
