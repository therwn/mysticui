"use client"

import * as React from "react"

import {
  BoldIcon,
  ItalicIcon,
  LinkIcon,
  UndoIcon,
} from "@/components/mystic/icons"
import { Toolbar } from "@/components/mystic/toolbar"

export default function ToolbarDemo() {
  const [bold, setBold] = React.useState(false)
  const [italic, setItalic] = React.useState(false)

  return (
    <Toolbar
      label="Text"
      tools={[
        [{ label: "Undo", icon: <UndoIcon />, onSelect: () => {} }],
        [
          {
            label: "Bold",
            icon: <BoldIcon />,
            pressed: bold,
            onSelect: () => setBold(!bold),
          },
          {
            label: "Italic",
            icon: <ItalicIcon />,
            pressed: italic,
            onSelect: () => setItalic(!italic),
          },
        ],
        [{ label: "Link", icon: <LinkIcon />, onSelect: () => {} }],
      ]}
    />
  )
}
