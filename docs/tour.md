# Tour

Install: `npx shadcn@latest add @mystic/tour`

Shows a page one thing at a time. The page gets darker, a light slides from one thing to the next, and a card with a few words goes along.

```tsx
import { Tour } from "@/components/mystic/tour"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `steps` | `TourStep[]` | required | Three to five. More than that nobody reads |
| `open`, `defaultOpen`, `onOpenChange` | | | Yours to hold, or `defaultOpen` to begin with the page |
| `remember` | `string` | | A name. Once seen or closed, it does not open again in this browser |
| `onFinish` | `() => void` | | Seen to the end. Closed before, only `onOpenChange` is called |
| `onStepChange` | `(index: number) => void` | | From 0 |
| `texts` | `{ next, back, done, close, count }` | English | |

`TourStep` is `{ target?, title, text?, side? }`:

| Key | Type | Notes |
|---|---|---|
| `target` | `string \| () => Element \| null` | A selector such as `"#search"` or `"[data-tour=search]"`. Without one the card stands in the middle, good for a greeting |
| `title` | `ReactNode` | What it is for, in a few words |
| `text` | `ReactNode` | One or two sentences |
| `side` | `"bottom" \| "top" \| "start" \| "end"` | `"bottom"` by default. If there is no room there, it finds another place |

## Behavior

- It scrolls to what it shows, and stays with it when the page is scrolled or gets another size.
- What is lit cannot be pressed meanwhile. The tour shows, it does not make people do things.
- The light takes the corners of what it shows. If a target is only a wrapper, give it the corner of what is in it.
- A target that is not on the page, or hidden on a phone, leaves the card in the middle. If the step makes no sense then, leave it out of `steps`.
- Arrow keys go on and back, Escape and the cross close it. A press beside it does nothing.
- With `remember`, `open` cannot bring it back either. For a button "Show me around", use a second Tour without it, or no `remember` and a state of your own.
- Begin it once somebody has arrived, never above a Dialog or a form. If only one thing is new, a Popover beside it is enough.

## Examples

```tsx
"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import { PlusIcon, SearchIcon } from "@/components/mystic/icons"
import { Tour } from "@/components/mystic/tour"

/** Begins with a press. With `defaultOpen` and `remember="welcome"` it begins once, by itself. */
export default function TourDemo() {
  const [open, setOpen] = React.useState(false)

  return (
    <div className="grid w-full max-w-md gap-6">
      <div className="flex justify-between">
        <Button id="tour-search" variant="secondary" icon={<SearchIcon />}>
          Search
        </Button>
        <Button id="tour-new" icon={<PlusIcon />}>
          New project
        </Button>
      </div>
      <Button variant="ghost" onClick={() => setOpen(true)}>
        Show me around
      </Button>
      <Tour
        open={open}
        onOpenChange={setOpen}
        steps={[
          {
            title: "Welcome",
            text: "Two things, and you know your way around.",
          },
          {
            target: "#tour-new",
            title: "Everything starts here",
            text: "A project holds your files, tasks and people.",
          },
          {
            target: "#tour-search",
            title: "Find anything",
            text: "Names, files and people, also inside of documents.",
          },
        ]}
      />
    </div>
  )
}
```
