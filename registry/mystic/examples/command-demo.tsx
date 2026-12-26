"use client"

import * as React from "react"

import {
  Command,
  CommandTrigger,
  type CommandGroup,
} from "@/components/mystic/command"
import { toast } from "@/components/mystic/toast"

const groups: CommandGroup[] = [
  {
    label: "Actions",
    items: [
      {
        label: "New project",
        shortcut: "Ctrl N",
        onSelect: () => toast.success("Project created"),
      },
      {
        label: "Theme",
        keywords: "color appearance",
        placeholder: "Choose a theme",
        items: ["Light", "Dark", "Same as system"].map((label) => ({
          label,
          onSelect: () => toast(`${label} it is`),
        })),
      },
    ],
  },
  {
    label: "Pages",
    items: [
      { label: "Calendar", href: "#calendar" },
      { label: "Files", href: "#files" },
      { label: "Invoices", href: "#invoices", keywords: "billing payment" },
      { label: "People", href: "#people", keywords: "team members" },
    ],
  },
]

export default function CommandDemo() {
  return (
    <Command
      label="Search"
      placeholder="Search pages and actions"
      empty="Nothing fits. Try another word."
      groups={groups}
    >
      <CommandTrigger />
    </Command>
  )
}
