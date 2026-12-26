# EmptyState

Install: `npx shadcn@latest add @mystic/empty-state`

Stands where a list, a table or a page has nothing yet, and says how it begins.

```tsx
import { EmptyState } from "@/components/mystic/empty-state"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` | `ReactNode` | required | What is missing: "No projects yet". A few words, no full stop |
| `description` | `ReactNode` | | How to go on, in one sentence |
| `icon` | `ReactNode` | | One icon of what will be here, such as `<FolderIcon />`. It lies carved into an empty place, and stands on it once the first button is pointed at |
| `level` | `2` to `6` | `2` | The heading level of the title |
| `autoFocus` | `boolean` | `false` | The title takes the focus. For when removing the last row has removed the button that was focused |
| `children` | `ReactNode` | | One Button, at most two. The first one is the first step |
| `className` and the rest of a `<div>` | | | |

## Behavior

- It has no surface. Put it where the rows would be, inside the Card or the frame that is there anyway, and keep the title of the page above it.
- In a Card with a title it takes the space of its own top away, so do not add or remove padding around it. The rows that come later go into `CardText`, so they start where the title starts.
- Give the list the same `min-h` as the EmptyState has, so the page does not jump when the first row comes. Its Button does not go with it: below the rows it stays as the way to the next one, `variant="secondary"`. `min-h-60` fits an icon, two lines and a Button.
- There are three kinds of nothing, with different words. New: the first Button creates something. Nothing found: name what was searched, and the Button clears the search. Not allowed: say who can help.
- While it is still loading there is no EmptyState but a Skeleton. If loading failed, use an Alert with a way to try again.
- One that is there when the page opens stands still. One that comes later moves in.
- No picture, no joke and no apology. No icon at all is fine too, in a small place always.

## Examples

```tsx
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
```
