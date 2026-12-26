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
