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
