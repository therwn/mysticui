# RadioGroup

Install: `npx shadcn@latest add @mystic/radio-group`

Picks one out of a few options that are all in view. One peg moves from option to option. Takes the same `options` as Select, so one can replace the other.

```tsx
import { RadioGroup } from "@/components/mystic/radio-group"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `ReactNode` | required | Names the group |
| `options` | `{ value: string, label: ReactNode, description?: ReactNode, disabled?: boolean }[]` | required | |
| `value`, `defaultValue` | `string \| null` | `null` | `null` or an empty string: nothing is chosen |
| `onValueChange` | `(value: string) => void` | | |
| `message` | `ReactNode` | | One line below the group. Announced to screen readers |
| `status` | `"idle" \| "error"` | `"idle"` | Colors the marks, and shakes the group once |
| `name` | `string` | | For a form |
| `required`, `disabled` | `boolean` | `false` | |
| `ref` | `Ref<HTMLInputElement>` | | `ref.current.focus()` goes to the chosen option, or to the first one. `id` and `onBlur` go to the group |
| `className` | `string` | | Goes to the whole group |

## Behavior

- It is one component. There is no `RadioGroupItem`, and no `Label` to add.
- Two to five options. With more, or in a tight place, use Select.
- Rows are 36px high, 56px with a description, 4px more on touch, and have no side padding. Inside a card, a dialog or among fields, give the group `className="px-(--mystic-pad)"`, so it starts where the titles and the text of the fields start.
- If one option is right for most people, choose it from the start. If not, start with `null` and check on submit: `status="error"` with a `message` that says what to do, "Choose a plan", and `ref.current?.focus()`. Clear both in `onValueChange`.
- What belongs to one option goes into its `description`, not into the `message`.
- The arrow keys move and choose at the same time. Tab goes to the chosen option and then out of the group.
- With React Hook Form, use `Controller`, as with Select: the props are the same.
- `value` is a plain `string` when `options` is typed that way. For a union, type the list: `const plans: RadioOption<Plan>[]`. `RadioOption` comes from the same file.

## Examples

```tsx
"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import { RadioGroup } from "@/components/mystic/radio-group"

const plans = [
  { value: "starter", label: "Starter", description: "1 project, 2 people" },
  {
    value: "team",
    label: "Team",
    description: "Any number of projects, 10 people",
  },
  { value: "company", label: "Company", description: "Any number of people" },
]

export default function RadioGroupDemo() {
  const [plan, setPlan] = React.useState<string | null>(null)
  const [missing, setMissing] = React.useState(false)
  const group = React.useRef<HTMLInputElement>(null)

  return (
    <form
      noValidate
      className="grid w-full max-w-md gap-(--mystic-gap)"
      onSubmit={(event) => {
        event.preventDefault()
        setMissing(!plan)
        if (!plan) group.current?.focus()
      }}
    >
      <RadioGroup
        ref={group}
        className="px-(--mystic-pad)"
        label="Plan"
        options={plans}
        value={plan}
        onValueChange={(next) => {
          setPlan(next)
          setMissing(false)
        }}
        status={missing ? "error" : "idle"}
        message={missing ? "Choose a plan." : null}
      />
      <Button type="submit" fullWidth>
        Continue
      </Button>
    </form>
  )
}
```
