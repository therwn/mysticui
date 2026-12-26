"use client"

import * as React from "react"

import { Select } from "@/components/mystic/select"

const roles = [
  { value: "admin", label: "Admin", description: "Can change everything" },
  { value: "editor", label: "Editor", description: "Adds and edits content" },
  { value: "viewer", label: "Viewer", description: "Can only look" },
]

export default function SelectDemo() {
  const [role, setRole] = React.useState<string | null>(null)

  return (
    <div className="w-full max-w-md">
      <Select
        label="Role"
        options={roles}
        value={role}
        onValueChange={setRole}
      />
    </div>
  )
}
