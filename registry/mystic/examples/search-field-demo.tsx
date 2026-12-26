"use client"

import * as React from "react"

import { EmptyState } from "@/components/mystic/empty-state"
import { SearchField } from "@/components/mystic/search-field"

type Person = { id: string; name: string; role: string }

/** Asks the server after each pause. An answer to an older question can never come in too late. */
export default function SearchFieldDemo({
  search,
  first = [],
}: {
  search: (query: string, signal: AbortSignal) => Promise<Person[]>
  first?: Person[]
}) {
  const [query, setQuery] = React.useState("")
  const [people, setPeople] = React.useState(first)

  return (
    <div className="grid w-full max-w-md gap-(--mystic-gap)">
      <SearchField
        label="Search people"
        shortcut="/"
        found={people.length}
        onSearch={async (query, signal) => {
          const found = await search(query, signal)
          if (signal.aborted) return
          setPeople(found)
          setQuery(query)
        }}
      />
      {people.length ? (
        <ul className="grid text-sm/5">
          {people.map((person) => (
            <li key={person.id} className="flex justify-between gap-4 py-2">
              <span className="truncate">{person.name}</span>
              <span className="text-mystic-mute">{person.role}</span>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          title={`Nobody called “${query}”`}
          description="Check the spelling, or search for a role."
        />
      )}
    </div>
  )
}
