"use client"

import * as React from "react"

import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroup,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuTrigger,
} from "@/components/mystic/menu"

/** How a list is shown. The menu stays open while these are changed. */
export default function MenuViewDemo() {
  const [order, setOrder] = React.useState("newest")
  const [archived, setArchived] = React.useState(false)

  return (
    <Menu>
      <MenuTrigger>View</MenuTrigger>
      <MenuContent align="end" className="w-60">
        <MenuRadioGroup label="Sort by" value={order} onValueChange={setOrder}>
          <MenuRadioItem value="newest">Newest first</MenuRadioItem>
          <MenuRadioItem value="name">Name</MenuRadioItem>
        </MenuRadioGroup>
        <MenuSeparator />
        <MenuGroup label="Show">
          <MenuCheckboxItem checked={archived} onCheckedChange={setArchived}>
            Archived
          </MenuCheckboxItem>
        </MenuGroup>
      </MenuContent>
    </Menu>
  )
}
