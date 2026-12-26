"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import { Card, CardText } from "@/components/mystic/card"
import { EmptyState } from "@/components/mystic/empty-state"
import { FolderIcon } from "@/components/mystic/icons"

/** The list and its empty state have the same height, so nothing jumps with the first project. */
export default function EmptyStateDemo() {
  const [projects, setProjects] = React.useState<string[]>([])
  const create = () =>
    setProjects([...projects, `Project ${projects.length + 1}`])

  return (
    <Card title="Projects" className="w-full max-w-md">
      <div className="grid min-h-60">
        {projects.length ? (
          <div className="flex flex-col justify-between gap-(--mystic-gap)">
            <CardText>
              <ul className="grid gap-(--mystic-gap)">
                {projects.map((name) => (
                  <li key={name}>{name}</li>
                ))}
              </ul>
            </CardText>
            <Button variant="secondary" fullWidth autoFocus onClick={create}>
              Create project
            </Button>
          </div>
        ) : (
          <EmptyState
            level={3}
            className="self-center"
            icon={<FolderIcon />}
            title="No projects yet"
            description="A project keeps its files, people and dates in one place."
          >
            <Button onClick={create}>Create project</Button>
          </EmptyState>
        )}
      </div>
    </Card>
  )
}
