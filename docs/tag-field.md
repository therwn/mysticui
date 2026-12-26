# TagField

Install: `npx shadcn@latest add @mystic/tag-field`

Every word that is finished becomes a tag: labels, topics, email addresses. The tags stand on one line that scrolls, so the field keeps its height.

```tsx
import { TagField } from "@/components/mystic/tag-field"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `ReactNode` | required | |
| `value`, `defaultValue` | `string[]` | `[]` | None of them twice |
| `onValueChange` | `(tags: string[]) => void` | | |
| `check` | `(word) => string \| undefined` | | Says what is wrong with a word. Then it stays in the field, with this message below |
| `max` | `number` | | At most this many |
| `separators` | `RegExp` | comma, semicolon, new line | What ends a word besides Enter. A space does not, because tags can have two words |
| `placeholder` | `string` | | Seen while it is empty and has the focus |
| `message` | `ReactNode` | | One line under the field: help, or what the status means |
| `status` | `"idle" \| "loading" \| "success" \| "error"` | `"idle"` | |
| `texts` | `{ remove, added, removed, twice }` | English | For screen readers, in another language |
| `name` | `string` | | A form gets every tag under this name: `data.getAll("labels")` |
| `className` | `string` | | Goes to the whole field |

All other props go to the `<input>`.

## Behavior

- Enter, a separator or leaving the field makes the tag. Enter in an empty field sends the form.
- A list that is pasted is split up. What does not pass `check` stays in the field, the rest become tags.
- Backspace in an empty field takes the last tag away. The arrow keys go to the tags, Delete removes the one that has the focus, and Tab goes past them.
- A word that is there already is not added. The tag shakes instead.
- With something to choose from, use Combobox with `multiple`: people should not guess which words exist.

## Examples

```tsx
"use client"

import * as React from "react"

import { TagField } from "@/components/mystic/tag-field"

/** Addresses to invite. What is no address yet stays in the field and says so. */
export default function TagFieldDemo() {
  const [emails, setEmails] = React.useState(["ada@example.com"])

  return (
    <TagField
      label="Invite by email"
      name="emails"
      inputMode="email"
      placeholder="name@example.com"
      max={10}
      value={emails}
      onValueChange={setEmails}
      check={(word) =>
        /^\S+@\S+\.\S+$/.test(word)
          ? undefined
          : `“${word}” is not an address yet`
      }
      message={
        emails.length === 1
          ? "One person gets an invitation."
          : `${emails.length} people get an invitation.`
      }
      className="w-full max-w-md"
    />
  )
}
```
