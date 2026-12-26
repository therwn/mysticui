"use client"

import * as React from "react"

import { Tree, type TreeItem } from "@/components/mystic/tree"

const files: TreeItem[] = [
  {
    id: "app",
    label: "app",
    children: [
      { id: "app/layout.tsx", label: "layout.tsx" },
      { id: "app/page.tsx", label: "page.tsx" },
    ],
  },
  // Its files are only fetched when it opens
  { id: "public", label: "public", folder: true },
  { id: "package.json", label: "package.json" },
]

/** Files of a project. A folder that is not here yet is fetched the first time it opens. */
export default function TreeDemo({
  load = async (id) => [{ id: `${id}/logo.svg`, label: "logo.svg" }],
}: {
  load?: (id: string) => Promise<TreeItem[]>
}) {
  const [items, setItems] = React.useState(files)
  const [open, setOpen] = React.useState(["app"])

  return (
    <Tree
      label="Project files"
      className="w-full max-w-xs"
      items={items}
      defaultValue="app/page.tsx"
      open={open}
      onOpenChange={async (ids) => {
        setOpen(ids)
        const empty = items.filter(
          (item) => item.folder && !item.children && ids.includes(item.id)
        )
        for (const { id } of empty) {
          const children = await load(id)
          setItems((last) =>
            last.map((item) => (item.id === id ? { ...item, children } : item))
          )
        }
      }}
    />
  )
}
