# InlineEdit

Install: `npx shadcn@latest add @mystic/inline-edit`

Text that is changed where it stands. It looks like the text around it until someone comes to it, and nothing moves when they do.

```tsx
import { InlineEdit } from "@/components/mystic/inline-edit"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` | required | What this text is, such as "Project name". Read out, not shown |
| `value`, `defaultValue` | `string` | `""` | What is saved. With `value`, change it in `onSave` |
| `onSave` | `(value) => void \| string \| Promise<void \| string>` | | Only when the text has changed. Return the promise and the text waits for it. Return a sentence to refuse it: "This name is taken." |
| `errorText` | `string` | `"Couldn't save. Try again."` | Shown when the promise was rejected |
| `placeholder` | `string` | | For an empty text: "Add a description" |
| `required` | `boolean` | `false` | An empty text is not saved, and the old one comes back |
| `multiline` | `boolean` | `false` | Several lines. Enter begins a new one, and Ctrl Enter or ⌘ Enter saves |
| `disabled`, `maxLength`, `ref` and the rest of an `<input>` | | | The `ref` is the `<input>` or the `<textarea>` |
| `className` | `string` | | The size and the weight of the text: `text-2xl/8 font-semibold` |

## Behavior

- Enter saves, and so does going on to something else. Escape brings the old text back. There is no Save and no Cancel button, so do not add them.
- There is no `editing` state to hold and no text to swap for an Input. It is always a field.
- While it is saving, a mark turns at its end. If it fails, the new text stays, so nobody types it twice.
- It takes over the font of what it is in. For a heading, put it into the heading: `<h1 className="text-2xl/8 font-semibold"><InlineEdit … /></h1>`.
- The text starts where the text around it starts. Its ground reaches 8px further, so leave that much room at the start.
- For one text at a time, such as a name, a title or a note. Several values that belong together are a form, in a Dialog or a Drawer.
- For a number, pass `inputMode="numeric"` and let `onSave` refuse what is none: `if (!/^\d+$/.test(value)) return "Only digits."`. The value stays a text. NumberField is for an amount in a form.
- It has the line height of the text and nothing around it, and the ground that comes with the pointer reaches 6px above and below. So put `gap-2` or more between two of them.
- It has no `name` for a form on purpose: it saves by itself.

## Examples

```tsx
"use client"

import * as React from "react"

import { InlineEdit } from "@/components/mystic/inline-edit"

/** The head of a project. `rename` gives back a sentence if the name is taken. */
export default function InlineEditDemo({
  rename,
  describe,
}: {
  rename: (name: string) => Promise<string | void>
  describe: (text: string) => Promise<void>
}) {
  const [name, setName] = React.useState("Harbor redesign")

  return (
    <header className="grid w-full max-w-2xl gap-2">
      <h1 className="text-2xl/8 font-semibold tracking-tight">
        <InlineEdit
          label="Project name"
          required
          maxLength={60}
          value={name}
          onSave={async (next) => {
            const problem = await rename(next)
            if (!problem) setName(next)
            return problem
          }}
        />
      </h1>
      <InlineEdit
        multiline
        label="Description"
        placeholder="Add a description"
        className="text-mystic-mute"
        onSave={describe}
      />
    </header>
  )
}
```
