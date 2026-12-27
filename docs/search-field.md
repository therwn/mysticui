# SearchField

Install: `npx shadcn@latest add @mystic/search-field`

Search field with loading state and result count. It waits for a pause, stops the search before, turns its lens while something is on its way, and says how many were found.

```tsx
import { SearchField } from "@/components/mystic/search-field"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` | required | "Search people". Stands in the empty field and names it. There is no `placeholder` |
| `value`, `defaultValue` | `string` | `""` | |
| `onValueChange` | `(value) => void` | | On every key. For a list that is here already |
| `onSearch` | `(value, signal) => unknown` | | After a pause, and at once on Enter or when it is emptied. For what has to be fetched |
| `wait` | `number` | `250` | How long the pause has to be, in milliseconds |
| `loading` | `boolean` | from `onSearch` | Turns the lens, if you hold the state yourself |
| `found` | `number` | | How many were found. Seen while something is typed, and read out |
| `foundLabel` | `(found) => string` | `"12 found"` | |
| `shortcut` | `string` | | The keys that put the cursor here from anywhere on the page, written as in Kbd: `"/"` or `"mod+j"`, which is ⌘ J on a Mac and Ctrl J everywhere else. Shown at the end while the field is empty |
| `clearLabel` | `string` | `"Clear"` | Names the button that empties it |
| `name`, `disabled`, `ref` and the rest of an `<input>` | | | The `ref` is the `<input>` |
| `className` | `string` | | Goes to the whole field. Use it for width and grid placement only |

## Behavior

- Return the promise from `onSearch`, and pass `signal` on to `fetch`. Then there is no debounce, no `loading` state and no answer that comes too late to build:

```tsx
<SearchField
  label="Search people"
  onSearch={async (query, signal) => {
    const response = await fetch(`/api/people?q=${encodeURIComponent(query)}`, { signal })
    setPeople(await response.json())
  }}
/>
```

- Handle your own errors in `onSearch`. The field only stops the lens.
- It is as high as a Button, to stand beside one above a list. It is not made for a form: there it would be an Input.
- To search a list that is here already, compare with `lib/mystic-words.ts`, which finds "Çanakkale" for "canakkale" and several words in any order. It is installed with Combobox and Command, or by itself: `npx shadcn@latest add @mystic/words`.

```tsx
import { fitOf, wordsOf } from "@/lib/mystic-words"

const words = wordsOf(query)
// fitOf(words, label, more?) is 0 when a word is nowhere. What is in `more` counts less. Several texts: join them with a space
const found = people.filter((person) => !words.length || fitOf(words, person.name, person.role) > 0)
```

- Escape empties it first. The next Escape closes the dialog around it.
- With `found={0}`, show an EmptyState in the place of the list.
- To choose one thing from a list, use Combobox. To find anything in the app and go there, use Command.

## Examples

```tsx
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
```
