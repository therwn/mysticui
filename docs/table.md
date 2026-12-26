# Table

Install: `npx shadcn@latest add @mystic/table`

Shows rows that share the same columns, and lets people sort and choose them. Rows that stay travel to their new place, so the eye can follow them. The rows are data: there is no `TableRow` or `TableCell` to write.

```tsx
import { sortRows, Table, type TableColumn, type TableSort } from "@/components/mystic/table"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` | required | What it lists, for screen readers. Not shown: the title comes from the Card around it |
| `columns` | `TableColumn<Row>[]` | required | See below |
| `rows` | `Row[]` | required | The rows of this page. The table sorts only what it gets here, so with pages see below |
| `rowKey` | `(row) => string` | required | The id of a row. Never the index: the motion and the selection follow it |
| `sort`, `defaultSort` | `{ column: string, direction: "asc" \| "desc" } \| null` | `null` | Held by you, or by the table itself |
| `onSortChange` | `(sort) => void` | | |
| `locale` | `string` | `lang` of the page | The language text is sorted in |
| `selected`, `defaultSelected` | `string[]` | | Keys of the chosen rows. One of them, or `onSelectedChange`, adds a checkbox to every row |
| `onSelectedChange` | `(keys: string[]) => void` | | |
| `rowLabel` | `(row) => string` | the key | Names the checkbox of a row for screen readers. Always pass it together with a selection |
| `selectAllLabel` | `string` | `"Select all"` | |
| `actions` | `ReactNode` | | Takes the place of the headings while rows are chosen. `Button size="sm" variant="ghost"` |
| `selectedText` | `(count) => string` | `"3 selected"` | Stands before `actions` |
| `loading` | `boolean` | `false` | Without rows: a skeleton in the shape of the columns. With rows: they step back until the new ones are there |
| `empty` | `ReactNode` | `"Nothing here yet"` | In place of the rows when there are none |
| `minRows` | `number` | `0` | Keeps the room of this many rows. Pass the page size, so the last page does not make everything below jump |
| `className` | `string` | | Goes to the whole table |

A column:

| Key | Type | Notes |
|---|---|---|
| `id` | `string` | Also what `sort.column` refers to |
| `header` | `ReactNode` | |
| `cell` | `(row) => ReactNode` | |
| `sortBy` | `(row) => string \| number \| Date \| boolean \| null`, or `true` | Makes the heading a button. The value is what is sorted, not what is shown. `true` when a server sorts: then listen to `onSortChange` and pass the rows in the new order |
| `align` | `"start" \| "end"` | `"end"` for numbers |
| `width` | any CSS width | Columns follow their content and stay put from page to page. Only needed for text that is to be cut: see below |
| `from` | `"sm" \| "md" \| "lg"` | Leaves the column out while the table itself is narrower than 384, 512 or 672px. For what can be missing on a phone |
| `footer` | `ReactNode` | A total, for example |

## Behavior

- Put it straight into a Card. It has no surface of its own, and its text starts where the title of the card starts.
- Rows are 48px high, headings 40px. Text in a cell stays on one line, so every row is as high as its skeleton. Cut what can get long: a `width` on the column, and `<span className="block truncate">` in the cell. Text that has to be read in full goes into `<p className="min-w-48 whitespace-normal">`, and that row grows.
- **With pages, sort before you slice**, or only the visible page is sorted. Hold `sort` yourself, and use the sorting of the table on all rows: `const sorted = sortRows(people, columns, sort)`, then `rows={sorted.slice(…)}`. In `onSortChange`, go back to page 1. Pass the `locale` as a fourth argument if the table has one.
- Sorting goes up, then down. Rows without a value come last either way.
- Shift and a click on a second checkbox chooses everything in between. The checkbox in the headings only stands for the rows of this page. Chosen rows on other pages stay chosen, and so do rows that a filter hides: `selectedText` counts every key in `selected`, and `actions` should act on all of them.
- The selection is only a list of keys. After you have removed rows, remove their keys too. If a filter should let go of what it hides, do that when the filter changes.
- What cannot be left out is scrolled sideways, and the edges fade while there is more. That is for phones. On a desktop every column should be in sight: count about 110px for each, give the page that room, and let the least important ones go with `from`.
- For a search or a filter that finds nothing, `empty` is the place to say so, with how to go on. It may hold a small secondary Button.
- While `loading`, leave the Pagination below in its place, with the last `count` that is known, or 1.
- To show one row from somewhere else, go to its page and scroll to an `id` that you put into its first cell. Rows take no `ref` or `id`.
- There is no search, no filter, no page and no server in it. Filter `rows` yourself, slice them for a page, and put a Pagination below.
- Column definitions go outside of the component, or into `useMemo`.
- Up to some hundred rows on one page. For more, use pages. It does not virtualize.
- A list of people with one button each is not a table. Use rows in a Card for that.

## Examples

```tsx
"use client"

import * as React from "react"

import { Avatar } from "@/components/mystic/avatar"
import { Badge } from "@/components/mystic/badge"
import { Button } from "@/components/mystic/button"
import { Card } from "@/components/mystic/card"
import { Pagination } from "@/components/mystic/pagination"
import {
  sortRows,
  Table,
  type TableColumn,
  type TableSort,
} from "@/components/mystic/table"

type Person = { id: string; name: string; role: string; joined: boolean; files: number }

const people: Person[] = [
  { id: "1", name: "Ada Moss", role: "Admin", joined: true, files: 48 },
  { id: "2", name: "Ben Ito", role: "Editor", joined: false, files: 0 },
  { id: "3", name: "Clara Voss", role: "Viewer", joined: true, files: 12 },
  { id: "4", name: "Dev Rao", role: "Editor", joined: true, files: 126 },
  { id: "5", name: "Elif Kaya", role: "Viewer", joined: false, files: 3 },
  { id: "6", name: "Finn Hale", role: "Editor", joined: true, files: 77 },
]

const columns: TableColumn<Person>[] = [
  {
    id: "name",
    header: "Name",
    sortBy: (person) => person.name,
    cell: (person) => (
      <span className="flex items-center gap-3">
        <Avatar size="sm" name={person.name} aria-hidden />
        <span className="font-medium whitespace-nowrap">{person.name}</span>
      </span>
    ),
  },
  // Not needed on a phone
  { id: "role", header: "Role", from: "md", cell: (person) => person.role },
  {
    id: "joined",
    header: "Status",
    cell: (person) =>
      person.joined ? <Badge tone="success">Joined</Badge> : <Badge>Invited</Badge>,
  },
  {
    id: "files",
    header: "Files",
    align: "end",
    sortBy: (person) => person.files,
    cell: (person) => person.files,
  },
]

const pageSize = 4

export default function TableDemo() {
  const [rows, setRows] = React.useState(people)
  const [selected, setSelected] = React.useState<string[]>([])
  const [sort, setSort] = React.useState<TableSort | null>(null)
  const [page, setPage] = React.useState(1)
  const count = Math.ceil(rows.length / pageSize)
  const current = Math.min(page, Math.max(count, 1))
  // First all rows, then the page. Otherwise only the rows of this page are sorted
  const sorted = sortRows(rows, columns, sort)

  return (
    <Card title="Team" className="w-full max-w-2xl">
      <Table
        label="Team"
        columns={columns}
        rows={sorted.slice((current - 1) * pageSize, current * pageSize)}
        rowKey={(person) => person.id}
        rowLabel={(person) => person.name}
        minRows={pageSize}
        sort={sort}
        onSortChange={(sort) => {
          setSort(sort)
          setPage(1)
        }}
        selected={selected}
        onSelectedChange={setSelected}
        empty="Nobody is left."
        actions={
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setRows(rows.filter((person) => !selected.includes(person.id)))
              setSelected([])
            }}
          >
            Remove
          </Button>
        }
      />
      <Pagination
        className="px-1 pt-2"
        label="Pages of the team"
        page={current}
        count={count}
        onPageChange={setPage}
      />
    </Card>
  )
}
```
