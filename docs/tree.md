# Tree

Install: `npx shadcn@latest add @mystic/tree`

Folders inside folders, with one item chosen. A thin line shows what lies in a folder, and it is a little clearer in the folder that holds the chosen one. The rows below make room when a folder opens.

```tsx
import { Tree, type TreeItem } from "@/components/mystic/tree"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `items` | `readonly TreeItem[]` | required | See below |
| `label` | `string` | required | What the tree holds, for screen readers: "Project files" |
| `value`, `defaultValue` | `string \| null` | `null` | The `id` that is chosen |
| `onValueChange` | `(id, item) => void` | | |
| `open`, `defaultOpen` | `string[]` | `[]` | The ids of the folders that are open. A folder in a closed folder can be open too |
| `onOpenChange` | `(ids) => void` | | All that are open now, not only the new one |
| `chooseFolders` | `boolean` | `false` | Folders can be chosen too. Then the arrow opens one without choosing it |
| `className` and the rest of a `<div>` | | | |

`TreeItem`

| Key | Type | Notes |
|---|---|---|
| `id` | `string` | Different from all others in the whole tree, such as the path |
| `label` | `string` | |
| `children` | `readonly TreeItem[]` | Makes it a folder, also when it is empty. Read only: to build a tree step by step, use a type of your own, `type Node = TreeItem & { children?: Node[] }` |
| `folder` | `boolean` | A folder whose children are not here yet |
| `icon` | `ReactNode` | Instead of the folder or the file |
| `detail` | `ReactNode` | Something short at the end of the row: a number, a Badge. Only to be read |
| `disabled` | `boolean` | |

## Behavior

- Pass the data. There are no parts to nest.
- To load a folder when it opens, give it `folder: true` without `children`, and fetch them in `onOpenChange`. The row shows that it waits until `children` is there.
- Keep `items` outside of the component or in `useMemo` or state, as with any long list.
- The arrow keys move and open, the first letters jump to a row, `*` opens every folder beside this one.
- If the chosen item lies in a closed folder, the folder is marked faintly.
- It has no surface and no scrolling. Put it right inside a Card, not in `CardText`, because the rows have their own padding. Or in a sidebar with `overflow-y-auto`.
- To get around in an app, use Sidebar. Tree is for things that people have put in order: files, categories, places.
- To search in it, put a SearchField above it, pass only the items that fit with the folders around them, and have all those folders in `open` while something is typed. Keep the folders that were open before in your own state, for when the search is over.
- It does not drag, rename or tick rows. For many ticks, use a Table or Checkboxes.

## Examples

```tsx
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
```
