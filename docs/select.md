# Select

Install: `npx shadcn@latest add @mystic/select`

Select for picking one option. There is no separate dropdown: the field itself grows into the list, and the chosen label travels back into the field. Has the same label, message and statuses as Input. Renders a `<button role="combobox">` through Base UI.

```tsx
import { Select, type SelectOption } from "@/components/mystic/select"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `ReactNode` | required | Rests inside the field, moves up when something is chosen. Doubles as the placeholder |
| `options` | `SelectOption[]` | required | `{ value: string, label: string, description?: ReactNode, disabled?: boolean }` |
| `value` | `string \| null` | | The chosen `value`. `null` or `""` means nothing is chosen |
| `defaultValue` | `string \| null` | `null` | For when the field keeps the choice itself |
| `onValueChange` | `(value) => void` | | Gets the value, not an event, and never `null`. The type follows from `options`: `SelectOption<Role>[]` gives a `Role`, plain `SelectOption[]` a `string` |
| `message` | `ReactNode` | | One line below: help, what the choice means, or the error. Announced to screen readers. Empty or `undefined` takes no space |
| `status` | `"idle" \| "loading" \| "success" \| "error"` | `"idle"` | You own it. While `"loading"`, the list does not open |
| `name`, `required` | | | The value is submitted with the form under `name`. `required` tells screen readers and stops a native submit. It adds no mark, and a form with `noValidate` has to check by itself |
| `onBlur` | `FocusEventHandler` | | Runs when the person leaves the field. Opening the list does not count as leaving |
| `disabled` | `boolean` | `false` | Fades the field and takes it out of the tab order |
| `ref` | `Ref<HTMLButtonElement>` | | The button, for example to focus it on an error. `id` and other button attributes go there too, and the label keeps working |
| `className` | `string` | | Goes to the whole field. Use it for width and grid placement only |

## Behavior

- It is one component. There is no `SelectTrigger`, `SelectContent`, `SelectItem` or `SelectValue`. Pass `options`.
- There is no `placeholder`. The label says what to choose: "Role", not "Select a role…".
- It is 48px high and fills its container, exactly like Input. Set the width on the container.
- The list opens over the field and covers what is below it. Nothing on the page moves. Without room below, it grows upward.
- Rows are 36px (40px on touch), or 52px with a `description`. Long lists scroll inside, up to 320px, and fade at the edge where they go on.
- Arrow keys, Home, End, typing the first letters, Enter, Space and Escape are built in.
- Options that come from a server: `options={[]} status="loading" message="Loading roles"` first, then the options and `status="idle"`. A `value` whose option has not arrived yet looks empty, and shows as soon as it does.
- While loading, the field can still take focus. If the form is submitted before the options are there, keep `status="loading"`, say so in the `message` and focus the field.
- An error is `status="error"` with a `message` that says what to do: "Choose a role.". Clear it in `onValueChange`.
- On submit, focus the first field with an error through its `ref`. The list does not open by itself.
- `description` is for what tells options apart in the list. It is not visible after the choice. If it still matters then, pass it as the `message` as well.
- Values are strings and must be unique. For numbers: `value={String(size)}` and `onValueChange={(value) => setSize(Number(value))}`.
- A choice cannot be cleared from the list. If "none" is a real choice, add an option for it, with a value like `"none"`, not `""`.
- With more than about fifteen options, or when people know what they are looking for, use Combobox. It takes the same `options` and adds a search. With two to five that fit on the page, use RadioGroup.
- There is no multiple choice or option group yet. For several out of a few, use CheckboxGroup.
- With React Hook Form, use `Controller`: `<Select label="Role" options={roles} name={field.name} ref={field.ref} value={field.value} onValueChange={field.onChange} onBlur={field.onBlur} status={fieldState.error ? "error" : "idle"} message={fieldState.error?.message} />`.

## Examples

```tsx
"use client"

import * as React from "react"

import { Select } from "@/components/mystic/select"

const roles = [
  { value: "admin", label: "Admin", description: "Can change everything" },
  { value: "editor", label: "Editor", description: "Adds and edits content" },
  { value: "viewer", label: "Viewer", description: "Can only look" },
]

export default function SelectDemo() {
  const [role, setRole] = React.useState<string | null>(null)

  return (
    <div className="w-full max-w-md">
      <Select
        label="Role"
        options={roles}
        value={role}
        onValueChange={setRole}
      />
    </div>
  )
}
```

```tsx
"use client"

import * as React from "react"

import { Button, type ButtonStatus } from "@/components/mystic/button"
import { Select, type SelectOption } from "@/components/mystic/select"

type Plan = "monthly" | "yearly"

const plans: SelectOption<Plan>[] = [
  { value: "monthly", label: "Monthly", description: "Cancel at any time" },
  { value: "yearly", label: "Yearly", description: "Two months free" },
]

/** Asks for a choice on submit, and goes to the field when it is missing. Pass the request as `onSave`. */
export default function SelectFormDemo({
  onSave = () => new Promise((resolve) => setTimeout(resolve, 1500)),
}: {
  onSave?: (plan: Plan) => Promise<unknown>
}) {
  const [plan, setPlan] = React.useState<Plan | null>(null)
  const [error, setError] = React.useState("")
  const [status, setStatus] = React.useState<ButtonStatus>("idle")
  const field = React.useRef<HTMLButtonElement>(null)

  async function submit(event: React.SyntheticEvent) {
    event.preventDefault()
    if (!plan) {
      setError("Choose how you want to pay.")
      field.current?.focus()
      return
    }
    setStatus("loading")
    try {
      await onSave(plan)
      setStatus("success")
    } catch {
      setStatus("error")
    }
    setTimeout(() => setStatus("idle"), 2200)
  }

  return (
    <form
      noValidate
      onSubmit={submit}
      className="grid w-full max-w-md gap-(--mystic-gap)"
    >
      <Select
        ref={field}
        label="Billing"
        options={plans}
        value={plan}
        onValueChange={(value) => {
          setPlan(value)
          setError("")
        }}
        status={error ? "error" : "idle"}
        message={error}
      />
      <Button
        type="submit"
        fullWidth
        status={status}
        loadingText="Saving"
        successText="Plan saved"
        errorText="Could not save"
      >
        Save plan
      </Button>
    </form>
  )
}
```
