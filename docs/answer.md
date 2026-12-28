# Answer

Install: `npx shadcn@latest add @mystic/answer`

Streaming Markdown for AI answers. It reads Markdown, evens out the lumps the text arrives in, and no line that already stands jumps.

```tsx
import { Answer } from "@/components/mystic/answer"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `text` | `string` | required | The whole answer so far, as Markdown. Not only the piece that has just come |
| `streaming` | `boolean` | `false` | More is on its way. Set it to `false` when the last piece is there, also after a stop |
| `actions` | `ReactNode` | | Beside the button that copies. Buttons with `size="sm" variant="ghost"` and an icon. They come when the answer is whole |
| `copyable` | `boolean` | `true` | The button that copies the answer as Markdown |
| `copyLabel`, `copiedLabel` | `string` | `"Copy answer"`, `"Copied"` | |
| `renderCode` | `(code: string, language: string) => ReactNode` | | Colors code. `CodeColors` of CodeBlock does it: `(code, language) => <CodeColors code={code} language={language} />`. It gets as much of the code as is shown, so anything else has to be quick too |
| `renderLink` | `({ href, text, children }) => ReactNode` | | Draws a link in your own way. `children` are its words, keep them. Return nothing for a normal link. `sourceLink` of Sources is made for it |
| `follow` | `boolean` | `false` | Keeps the end in view while it is written, until the reader scrolls up |
| `level` | `2` to `6` | `3` | The heading level that `#` gets. Deeper ones count on from there |
| `size` | `"md" \| "sm"` | `"md"` | 16px or 14px text. The small one is for what stands beside something |
| `className`, `id`, … | | | Everything a `div` takes |

## Behavior

- It draws one answer, not a conversation. What the person said goes above it as a line of its own, `ms-auto w-fit max-w-[80%] rounded-(--mystic-radius-control) bg-mystic-ink/6 px-4 py-2.5`, with `gap-8` between the turns. An Answer has no bubble and no card.
- With the AI SDK, one Answer for each text part: `text={part.text}` and `streaming={part.state === "streaming"}`.
- Do not add a typewriter, a caret or a fade of your own, and do not hold the text back. Words come in at the pace the model has, and the rest follows at once when the stream ends.
- While `text` is still empty and `streaming` is on, a small stone waits where the first word will be. No skeleton and no spinner. For what the model does before it answers, put a Thinking above it.
- An answer that is there when the page opens stands still at once.
- What cannot be known yet is not shown yet: a half link waits, a table comes when all its rows are there. Bold text and code are bold and code from their first letter.
- It reads paragraphs, headings, lists, tasks, quotes, tables, code, links, bold, italic and crossed out text. HTML is shown as the text it is. An image becomes a link to it, so an answer cannot load anything from elsewhere. Only `http`, `https`, `mailto`, `tel`, paths and `#` can be followed.
- Long code and wide tables scroll sideways in themselves. The page never does.
- A screen reader hears it once it is whole.
- After a stop, keep the text that is there and set `streaming` to `false`. A stop before the first word leaves nothing: take that Answer away, or say that it was stopped.
- `follow` scrolls the box around it, or the page. Set it on the last Answer only. It holds on to the end, but does not go there by itself: when a question is sent, scroll to the end once.

## Examples

```tsx
"use client"

import * as React from "react"

import { Answer } from "@/components/mystic/answer"
import { Button } from "@/components/mystic/button"
import { RetryIcon } from "@/components/mystic/icons"

const whole = `Yes, that wall can go. It carries **no weight**: the beams above it run the other way.

1. Switch off the circuit for the kitchen. Two cables run through the wall, \`E4\` and \`E5\`.
2. Let the engineer confirm it on site. That takes a morning.`

/** The timer stands for the model. With the AI SDK, text and streaming come from the part of the message. */
export default function AnswerDemo() {
  const [end, setEnd] = React.useState(0)
  const streaming = end < whole.length

  React.useEffect(() => {
    if (!streaming) return
    const timer = window.setTimeout(() => setEnd(end + 18), 120)
    return () => window.clearTimeout(timer)
  }, [end, streaming])

  return (
    <Answer
      className="w-full max-w-2xl"
      text={whole.slice(0, end)}
      streaming={streaming}
      actions={
        <Button
          size="sm"
          variant="ghost"
          aria-label="Answer again"
          className="text-mystic-mute hover:text-mystic-ink"
          icon={<RetryIcon />}
          onClick={() => setEnd(0)}
        />
      }
    />
  )
}
```
