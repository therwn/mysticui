# Textarea

Install: `npx shadcn@latest add @mystic/textarea`

Text field for several lines that grows with its content. The same label, message and statuses, and it grows with the text. Renders a native `<textarea>`.

```tsx
import { Textarea, type TextareaStatus } from "@/components/mystic/textarea"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `ReactNode` | required | Rests on the first line, moves up on focus or when there is a value |
| `message` | `ReactNode` | | One line below: help, or what the status means. Announced to screen readers |
| `status` | `"idle" \| "loading" \| "success" \| "error"` | `"idle"` | As in Input |
| `value`, `defaultValue` | `string` | `""` | |
| `onValueChange` | `(value: string) => void` | | Next to the native `onChange` |
| `rows` | `number` | `3` | Lines it shows when empty |
| `maxRows` | `number` | `10` | Grows up to here, then scrolls inside |
| `limit` | `number` | | Shows a counter in the corner, which turns red past the limit |
| `placeholder` | `string` | | An example. Shows only on focus |
| `ref` | `Ref<HTMLTextAreaElement>` | | The native element. `id`, `name`, `required` and other attributes go there too |
| `className` | `string` | | Goes to the whole field. Use it for width and grid placement only |

## Behavior

- Everything in the Input guide about messages, errors and when to check holds here too.
- It fills its container and sets its own height. Do not set a height, and do not add a resize handle.
- `limit` does not stop the typing, so a pasted text is not cut without a word. Compare `value.length` with it on submit, and say by how much it is too long: "Shorten it by 12 characters". There is no `maxLength`.
- Enter makes a new line. The form is sent with its button.
- `rows={2}` for a short note, the default for a description, `rows={6}` for a letter.

## Examples

```tsx
"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import { Textarea } from "@/components/mystic/textarea"

const LIMIT = 160

export default function TextareaDemo() {
  const [bio, setBio] = React.useState("")
  const [error, setError] = React.useState("")
  const field = React.useRef<HTMLTextAreaElement>(null)

  return (
    <form
      noValidate
      className="grid w-full max-w-md gap-(--mystic-gap)"
      onSubmit={(event) => {
        event.preventDefault()
        const over = bio.length - LIMIT
        const problem = !bio.trim()
          ? "Write a sentence or two."
          : over > 0
            ? `Shorten it by ${over} characters.`
            : ""
        setError(problem)
        if (problem) field.current?.focus()
      }}
    >
      <Textarea
        ref={field}
        label="About you"
        placeholder="What do you work on?"
        limit={LIMIT}
        value={bio}
        onValueChange={(next) => {
          setBio(next)
          setError("")
        }}
        status={error ? "error" : "idle"}
        message={error || "Shown below your name."}
      />
      <Button type="submit" fullWidth>
        Save
      </Button>
    </form>
  )
}
```
