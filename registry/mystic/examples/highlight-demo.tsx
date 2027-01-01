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
      <ul className="grid gap-3 px-(--mystic-indent) text-sm/5">
        {answers.map((answer) => (
          <li key={answer}>
            <Highlight words={query}>{answer}</Highlight>
          </li>
        ))}
      </ul>
    </div>
  )
}
