# Skeleton

Install: `npx shadcn@latest add @mystic/skeleton`

Stands where something is on its way, in its size. One light runs over all pieces together, and what has been loaded comes out behind it.

```tsx
import { Skeleton, SkeletonGroup, SkeletonText } from "@/components/mystic/skeleton"
```

## SkeletonGroup

| Prop | Type | Default | Notes |
|---|---|---|---|
| `loading` | `boolean` | required | |
| `label` | `string` | required | Said to screen readers: "Loading people" |
| `fallback` | `ReactNode` | required | The skeleton, in the layout of what it stands for |
| `children` | `ReactNode` | | What has been loaded. Rendered only when `loading` is `false`, so it can use the data safely |
| `className` | `string` | | |

## Skeleton, SkeletonText

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` | | Size and corner of a Skeleton: `size-10 rounded-(--mystic-radius-button)`. Without it, a line 16px high over the whole width |
| `lines` | `number` | `2` | Only SkeletonText. Lines as high as `text-sm/5`, the last one shorter |

## Behavior

- Build the `fallback` from the same boxes as the content: same gaps, same heights, same corners. Then nothing moves when it arrives. A Skeleton takes the corner of what it stands for, and an Avatar is `rounded-(--mystic-radius-button)` at 40px, not a circle.
- Keep both in one `SkeletonGroup`. A Skeleton alone stands still: the light belongs to the group.
- If it takes less than a quarter of a second, the content is simply there. Do not add a delay of your own.
- Do not write `{loading ? <Skeleton /> : <Content />}`. That skips the change from one to the other. Pass both to the group.
- Only for content that is not there yet. For a task that somebody started, use the `status` of the Button, or Progress. For a field that waits, use its `status="loading"`.
- Table has its own skeleton. Pass `loading` there.

## Examples

```tsx
"use client"

import * as React from "react"

import { Avatar } from "@/components/mystic/avatar"
import { Button } from "@/components/mystic/button"
import {
  Skeleton,
  SkeletonGroup,
  SkeletonText,
} from "@/components/mystic/skeleton"

const people = [
  { name: "Ada Moss", email: "ada@example.com" },
  { name: "Ben Ito", email: "ben@example.com" },
  { name: "Clara Voss", email: "clara@example.com" },
]

/** Waits by itself here. Set `loading` from your own request instead. */
export default function SkeletonDemo() {
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    if (!loading) return
    const timer = setTimeout(() => setLoading(false), 2400)
    return () => clearTimeout(timer)
  }, [loading])

  return (
    <div className="grid w-full max-w-md gap-6">
      <SkeletonGroup
        loading={loading}
        label="Loading people"
        fallback={
          <div className="grid gap-5">
            {people.map((person) => (
              <div key={person.name} className="flex items-center gap-3">
                <Skeleton className="size-10 rounded-(--mystic-radius-button)" />
                <SkeletonText className="max-w-48" />
              </div>
            ))}
          </div>
        }
      >
        <ul className="grid gap-5">
          {people.map((person) => (
            <li key={person.name} className="flex items-center gap-3 text-sm/5">
              <Avatar name={person.name} aria-hidden />
              <div>
                <p className="font-medium">{person.name}</p>
                <p className="text-mystic-mute">{person.email}</p>
              </div>
            </li>
          ))}
        </ul>
      </SkeletonGroup>
      <Button
        size="sm"
        variant="secondary"
        className="justify-self-start"
        disabled={loading}
        focusableWhenDisabled
        onClick={() => setLoading(true)}
      >
        Load again
      </Button>
    </div>
  )
}
```
