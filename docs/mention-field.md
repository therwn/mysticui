# MentionField

Install: `npx shadcn@latest add @mystic/mention-field`

A Textarea that knows people. After an @ it shows who is meant, and marks the name in the text.

```tsx
import { MentionField, MentionText, type MentionOption } from "@/components/mystic/mention-field"
import { mentionsIn } from "@/lib/mystic-mentions"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `options` | `{ value, label, description?, icon?, color?, disabled? }[]` | required | Who can be mentioned. `icon` takes `<Avatar size="xs" />`. The `label` stands in the text, so no two are the same. `color` counts with `tone="own"` |
| `value`, `defaultValue` | `string` | `""` | Plain text: `"Thanks @Ada Lovelace"`. No ids and no HTML in it |
| `onValueChange` | `(value: string, mentions: string[]) => void` | | `mentions` holds the `value` of everyone who is in the text, each once |
| `onSearch` | `(query: string) => void` | | What has been typed after the @. For people that come from a server |
| `trigger` | `string` | `"@"` | `"#"` for topics |
| `tone` | `"neutral" \| "accent" \| "own"` | `"neutral"` | The color of the names in the text: gray, the blue of the theme, or for each name another one |
| `listLabel` | `string` | `"People to mention"` | For screen readers |
| `label`, `message`, `status`, `rows`, `maxRows`, `limit`, … | as in Textarea | | Everything a Textarea takes |

## Behavior

- The value is text that can be read as it is, in a mail too. Who was meant is found again with `mentionsIn(text, options)`, also on the server. Save the text and the ids together.
- The list opens at the @, and only where a word could begin: an email address does not open it. The arrow keys choose, Enter and Tab take it, Escape closes the list and leaves the text.
- Backspace after a name takes away the whole name. Undo brings it back.
- With `onSearch`, pass what the server found as `options`. Whoever has been offered once stays known, so a name in the text keeps its mark.
- With a `value` that mentions people from the start, `options` must hold them from the start too.
- Enter makes a new line. To send with Enter, use Prompt, or send with a button beside this.
- With `tone="own"` a name gets its color from its letters, so it is the same everywhere. An option with a `color`, such as a label, brings its own: any color of CSS. It is made darker or lighter until it can be read in both themes, so pass the color of the brand as it is.
- Use one tone in the whole app. `own` is for talks between several people, and for labels that have a color already.
- The color only marks. Who is meant stands in the text, so nothing depends on seeing it.

## Showing the text later

`MentionText` shows a saved text with the same marks. It is a `<p>`, and takes the size of the text around it.

```tsx
<MentionText tone="own" options={team} className="text-sm/6">
  {comment.text}
</MentionText>
```

It takes `children` (the plain text), `options`, `trigger`, `tone` and everything a `<p>` takes. For links to the people, cut the text with `mentionPieces(text, options)` from `@/lib/mystic-mentions`.

## Examples

```tsx
"use client"

import * as React from "react"

import { Avatar } from "@/components/mystic/avatar"
import { Button } from "@/components/mystic/button"
import { Card } from "@/components/mystic/card"
import { MentionField } from "@/components/mystic/mention-field"

const team = [
  { value: "mara", label: "Mara Lindqvist", description: "Design" },
  { value: "tom", label: "Tom Okafor", description: "Operations" },
  { value: "june", label: "June Park", description: "Photography" },
  { value: "elias", label: "Elias Brandt", description: "Finance" },
].map((person) => ({
  ...person,
  icon: <Avatar name={person.label} size="xs" />,
}))

/** A comment. Whoever is mentioned gets a mail, so the ids go along with the text. */
export default function MentionFieldDemo({
  onSend = () => {},
}: {
  onSend?: (comment: { text: string; mentions: string[] }) => void
}) {
  const [text, setText] = React.useState("")
  const [mentions, setMentions] = React.useState<string[]>([])

  return (
    <Card title="Comment" className="w-full max-w-md">
      <form
        className="grid gap-(--mystic-gap)"
        onSubmit={(event) => {
          event.preventDefault()
          if (!text.trim()) return
          onSend({ text, mentions })
          setText("")
          setMentions([])
        }}
      >
        <MentionField
          label="Write a comment"
          placeholder="Type @ to mention someone"
          options={team}
          value={text}
          onValueChange={(text, mentions) => {
            setText(text)
            setMentions(mentions)
          }}
        />
        <Button type="submit" fullWidth>
          Send
        </Button>
      </form>
    </Card>
  )
}
```
