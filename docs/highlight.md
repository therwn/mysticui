# Highlight

Install: `npx shadcn@latest add @mystic/highlight`

A text in which what was looked for is marked. Works in server components.

```tsx
import { Highlight } from "@/components/mystic/highlight"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `children` | `string` | required | The whole text, as text and not as elements |
| `words` | `string \| string[]` | required | A text whose words are looked for one by one, or a list of phrases that stay together |
| `tone` | `"neutral" \| "accent"` | `"neutral"` |  |

## Behavior

- Finds "Çeşme" for "cesme" and "Göcek" for "gocek", like SearchField, Combobox and Command.
- It marks the start of a longer word too, so there is something to see while somebody types.
- It does not leave anything out. Which rows are shown is up to you: `fitOf(wordsOf(query), text)` in `@/lib/mystic-words` compares in the same way and gives 0 for what does not fit.
- Combobox, Command and MentionField already mark what was typed. They do not need it.
- It is a `mark` inside a `span` and takes the size and color of the text around it.

## Examples

```tsx
"use client"

import * as React from "react"

import { Highlight } from "@/components/mystic/highlight"
import { SearchField } from "@/components/mystic/search-field"

const answers = [
  "How do I moor a boat at the pier?",
  "The pier is closed on Thursday",
  "Prices for a boat of up to 12 metres",
]

export default function HighlightDemo() {
  const [query, setQuery] = React.useState("pier")
  return (
    <div className="grid w-full max-w-md gap-4">
      <SearchField
        label="Search help"
        value={query}
        onValueChange={setQuery}
      />
      <ul className="grid gap-3 px-(--mystic-pad) text-sm/5">
        {answers.map((answer) => (
          <li key={answer}>
            <Highlight words={query}>{answer}</Highlight>
          </li>
        ))}
      </ul>
    </div>
  )
}
```
