"use client"

import { FloatingButton } from "@/components/mystic/floating-button"
import { CalendarIcon, FileIcon, FolderIcon } from "@/components/mystic/icons"

/** In the corner of the window. The one that is used most is closest to the thumb. */
export default function FloatingButtonDemo() {
  return (
    <FloatingButton
      label="New"
      actions={[
        { label: "Folder", icon: <FolderIcon />, onSelect: () => {} },
        { label: "Meeting", icon: <CalendarIcon />, onSelect: () => {} },
        { label: "Note", icon: <FileIcon />, onSelect: () => {} },
      ]}
    />
  )
}
