"use client"

import * as React from "react"

import { Badge } from "@/components/mystic/badge"
import { Card } from "@/components/mystic/card"
import { SortableList } from "@/components/mystic/sortable-list"
import { toast } from "@/components/mystic/toast"

const start = [
  { id: "roof", name: "Fix the roof", due: "This week" },
  { id: "paint", name: "Paint the hall", due: "April" },
  { id: "garden", name: "Plant the garden", due: "May" },
  { id: "lights", name: "Change the lights", due: "June" },
]

/** What comes first is on top. The order is there at once, and goes back if it cannot be saved. */
export default function SortableListDemo({
  onSave = async () => {},
}: {
  onSave?: (ids: string[]) => Promise<void>
}) {
  const [tasks, setTasks] = React.useState(start)

  return (
    <Card title="What comes first?" className="w-full max-w-md">
      <SortableList
        label="Tasks"
        items={tasks}
        nameOf={(task) => task.name}
        onItemsChange={async (next) => {
          setTasks(next)
          try {
            await onSave(next.map((task) => task.id))
          } catch {
            setTasks(tasks)
            toast.error("Couldn’t save the order")
          }
        }}
      >
        {(task) => (
          <span className="flex items-center justify-between gap-3">
            <span className="truncate font-medium">{task.name}</span>
            <Badge>{task.due}</Badge>
          </span>
        )}
      </SortableList>
    </Card>
  )
}
