# Checkbox

Install: `npx shadcn@latest add @mystic/checkbox`

A box with its label, and a group of them under one name. The whole row can be pressed. `Checkbox` is for one thing that is true or not, `CheckboxGroup` for picking several out of a few.

```tsx
import { Checkbox, CheckboxGroup } from "@/components/mystic/checkbox"
```

## Checkbox

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `ReactNode` | required | What is true when it is ticked. May hold a link. Pressing the link does not tick the box |
| `description` | `ReactNode` | | A second, quieter line |
| `checked`, `defaultChecked` | `boolean` | `false` | |
| `onCheckedChange` | `(checked: boolean) => void` | | There is no `onChange` |
| `indeterminate` | `boolean` | `false` | Shows a dash: only some of what lies below it is ticked |
| `message` | `ReactNode` | | One line below. Announced to screen readers |
| `status` | `"idle" \| "error"` | `"idle"` | Colors the box, and shakes the row once |
| `ref` | `Ref<HTMLElement>` | | The box, for example to focus it. `id`, `name`, `value`, `required` and `form` go to the native input |
| `className` | `string` | | Goes to the whole row |

## CheckboxGroup

| Prop | Type | Notes |
|---|---|---|
| `label` | `ReactNode` | Required. Names the group |
| `options` | `{ value: string, label: ReactNode, description?: ReactNode, disabled?: boolean }[]` | Required. The same shape as in RadioGroup and Select |
| `value`, `defaultValue` | `string[]` | The values that are ticked, in the order in which they were ticked |
| `onValueChange` | `(value: string[]) => void` | |
| `message`, `status`, `disabled`, `className` | | As above |
| `name` | `string` | In a form, it is sent once for every ticked value |
| `ref` | `Ref<HTMLElement>` | The first box, for example to focus it. `id` goes to the group |

## Behavior

- `label` is built in. Do not wrap it in a `<label>`, and do not put a `Label` next to it.
- A row is 36px high, 56px with a description, 4px more on touch, and has no side padding. Inside a card, a dialog or among fields, give it `className="px-(--mystic-pad)"`, so it starts where the titles and the text of the fields start.
- Rows of a group need no gap. Several single checkboxes neither: stack them in a plain `<div>`.
- An error means it has to be ticked: `status="error"` with a `message`, set on submit. Focus it through `ref`. Clear both in `onCheckedChange`.
- For "select all", use one `Checkbox` with `indeterminate` above the others, as in the example. The rows below it take `ps-9`.
- One setting that takes effect at once is a Switch. What is sent with a form is a Checkbox.
- A `CheckboxGroup` may also be saved at once, when its options answer one question, such as "Email me when". Save quietly on every change. If that fails, put the old value back and say so with `status="error"` and a `message`.
- With React Hook Form, use `Controller`: `<Checkbox label="…" name={field.name} ref={field.ref} checked={field.value} onCheckedChange={field.onChange} onBlur={field.onBlur} status={fieldState.error ? "error" : "idle"} message={fieldState.error?.message} />`. A group takes `value` and `onValueChange` instead.

## Examples

```tsx
"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import { Checkbox } from "@/components/mystic/checkbox"

export default function CheckboxDemo() {
  const [agreed, setAgreed] = React.useState(false)
  const [missing, setMissing] = React.useState(false)
  const box = React.useRef<HTMLElement>(null)

  return (
    <form
      noValidate
      className="grid w-full max-w-md gap-(--mystic-gap)"
      onSubmit={(event) => {
        event.preventDefault()
        setMissing(!agreed)
        if (!agreed) box.current?.focus()
      }}
    >
      <Checkbox
        ref={box}
        className="px-(--mystic-pad)"
        label={
          <>
            I agree to the{" "}
            <a href="/terms" className="underline underline-offset-4">
              terms of use
            </a>
          </>
        }
        checked={agreed}
        onCheckedChange={(next) => {
          setAgreed(next)
          setMissing(false)
        }}
        status={missing ? "error" : "idle"}
        message={missing ? "Tick this to go on." : null}
      />
      <Button type="submit" fullWidth>
        Create account
      </Button>
    </form>
  )
}
```

```tsx
"use client"

import * as React from "react"

import { Checkbox, CheckboxGroup } from "@/components/mystic/checkbox"

const events = [
  { value: "mention", label: "Someone mentions me" },
  { value: "reply", label: "Someone replies to me" },
  { value: "digest", label: "Weekly digest", description: "Every Monday morning" },
]
const files = ["Contract.pdf", "Offer.pdf", "Notes.txt"]

export default function CheckboxGroupDemo() {
  const [chosen, setChosen] = React.useState<string[]>(["mention"])
  const [picked, setPicked] = React.useState<string[]>(["Offer.pdf"])

  return (
    <div className="grid w-full max-w-md gap-8">
      <CheckboxGroup
        label="Send me an email when"
        options={events}
        value={chosen}
        onValueChange={setChosen}
      />

      {/* Select all */}
      <div>
        <Checkbox
          label="All files"
          checked={picked.length === files.length}
          indeterminate={picked.length > 0 && picked.length < files.length}
          onCheckedChange={(all) => setPicked(all ? files : [])}
        />
        <div className="ps-9">
          {files.map((file) => (
            <Checkbox
              key={file}
              label={file}
              checked={picked.includes(file)}
              onCheckedChange={(on) =>
                setPicked(
                  on ? [...picked, file] : picked.filter((item) => item !== file)
                )
              }
            />
          ))}
        </div>
      </div>
    </div>
  )
}
```
