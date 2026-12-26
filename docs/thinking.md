# Thinking

Install: `npx shadcn@latest add @mystic/thinking`

What an assistant does before it answers. Every step is a stone on a thread. When the thought is done, all of them come together in one line.

```tsx
import { Thinking } from "@/components/mystic/thinking"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `active` | `boolean` | required | It is still at it. When this ends, everything folds into one line |
| `steps` | `{ label: string, detail?: ReactNode }[]` | `[]` | The steps so far. While active, the last one is what it does now |
| `text` | `string` | `""` | The thoughts themselves as they come, as Markdown. The whole text so far |
| `label` | `string` | `"Thinking"` | |
| `doneLabel` | `string \| ((seconds: number \| null) => string)` | `"Thought for 12 seconds"` | `null` if nobody counted, as in an old conversation |
| `seconds` | `number` | | How long it took, for one that is loaded again. Otherwise it counts by itself |
| `open`, `onOpenChange` | `boolean`, `(open: boolean) => void` | | To hold it yourself |
| `className`, `id`, … | | | Everything a `div` takes |

## Behavior

- It stands above the Answer it belongs to, `gap-2` apart, and stays there when it is done. Do not remove it when the answer begins.
- With the AI SDK: `active` is true from sending until the first word of the answer. A reasoning part goes in as `text={part.text}`. Tools that run on the way go in as `steps`.
- Only ever add to `steps`. A new one comes down out of the one before it. Its label may change while it is the last one.
- A label is what happens, in the words of the person: "Reading the floor plan", not "tool_call: read_pdf". The `detail` is what came of it, in one short line.
- It opens by itself while active and folds a moment after it is done. Someone who folds or opens it by hand decides, until the next thought begins. Folded while active, the line says the current step.
- Without steps and text it is one line that cannot be opened.
- One that is already done when the page opens starts folded. Pass `seconds` if you stored them.
- While they come, `text` shows in a window of six lines that follows them. Opened later, all of it is there.
- Do not put a Card around it, and no spinner beside it. For a wait without an assistant, use Progress or `status="loading"` on the button.

## Examples

```tsx
"use client"

import * as React from "react"

import { Answer } from "@/components/mystic/answer"
import { Thinking } from "@/components/mystic/thinking"

const steps = [
  { label: "Reading the floor plan", detail: "4 pages, 2 of them drawings" },
  { label: "Looking for walls that carry weight", detail: "W-12 is not one" },
  { label: "Checking where the beams lie" },
]

/** The timer stands for the model. The thought stays above its answer when it is done. */
export default function ThinkingDemo() {
  const [at, setAt] = React.useState(0)
  const active = at <= steps.length

  React.useEffect(() => {
    if (!active) return
    const timer = window.setTimeout(() => setAt(at + 1), 1400)
    return () => window.clearTimeout(timer)
  }, [active, at])

  return (
    <div className="grid w-full max-w-2xl grid-cols-[minmax(0,1fr)] gap-2">
      <Thinking active={active} steps={steps.slice(0, at)} />
      {active ? null : (
        <Answer text="Yes, that wall can go. It carries **no weight**." />
      )}
    </div>
  )
}
```
