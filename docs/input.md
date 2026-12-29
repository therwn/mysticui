# Input

Install: `npx shadcn@latest add @mystic/input`

Text field with label, message and validation states. Renders a native `<input>` through Base UI, and accepts every prop that an input accepts.

```tsx
import { Input, type InputStatus } from "@/components/mystic/input"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `ReactNode` | required | Rests inside the field, moves up on focus or when there is a value |
| `message` | `ReactNode` | | One line below: help, or what the status means. Announced to screen readers |
| `status` | `"idle" \| "loading" \| "success" \| "error"` | `"idle"` | You own it. Brings the icon, the color and the shake on error |
| `placeholder` | `string` | | An example value. Shows only on focus, so it never covers the label |
| `onValueChange` | `(value: string) => void` | | Next to the native `onChange` |
| `ref` | `Ref<HTMLInputElement>` | | The native input, for example to focus it. `id`, `name`, `required` and other input attributes go there too, and the label keeps working |
| `className` | `string` | | Goes to the whole field. Use it for width and grid placement only |

## Behavior

- It is 48px high and fills its container. Set the width on the container.
- What is typed rises into its place, letter by letter, and what is deleted falls. This is built in. While it moves, the letters are drawn over the input, so do not set `-webkit-text-fill-color` on it. `value`, selection and autofill work as in a native input.
- `label`, `message` and the error wiring (`aria-invalid`, `aria-describedby`) are built in. Do not add your own `<label>`, error text or status icon.
- There is no `error` prop. An error is `status="error"` with a `message`.
- The message opens on the spring and pushes what is below it. Do not reserve space for it. While the pointer is down it waits, so a check on blur does not move the button that is being pressed.
- `required` shows no mark. In a form where most fields are required, write "(optional)" into the label of the others, and "(required)" where most are not.
- Check when the person leaves the field, not on every key. An empty required field is not an error yet at that point, only on submit. While they type, go back to `status="idle"` and the help text.
- In a form, Enter submits, so check again in `onSubmit`. Only a field outside a form needs its own Enter handler.
- A success message replaces the help text and stays until the value changes. Its color calms down by itself, the check icon stays.
- An error message says what to do: "Add the part after @, like name@company.com", not "Invalid email".
- On submit, focus the first field with an error. Put `noValidate` on the form, or the browser shows its own bubble instead.
- With React Hook Form: `<Input label="Email" {...register("email")} status={errors.email ? "error" : "idle"} message={errors.email?.message} />`.
- There is no slot for a button or icon inside the field. For a password use PasswordField, for a search above a list SearchField, for a number NumberField.
- In a form, stack fields and the button with `grid gap-(--mystic-gap)`.

## A check that asks a server

Answers can arrive after the person has typed something else. Ignore those. When the form is submitted while a check is running, show the button as loading and wait for the answer.

```tsx
const run = React.useRef(0)

function change(value: string) {
  run.current++ // whatever was on its way is out of date
  setEmail(value)
  setStatus("idle")
  setMessage("")
}

async function check() {
  const id = ++run.current
  setStatus("loading")
  setMessage("Checking the address")
  const taken = await isTaken(email)
  if (id !== run.current) return
  setStatus(taken ? "error" : "success")
  setMessage(taken ? "This address already has an account. Sign in instead." : "You can use this address.")
}
```

## Examples

```tsx
import { Input } from "@/components/mystic/input"

export default function InputDemo() {
  return (
    <div className="grid w-full max-w-md gap-(--mystic-gap)">
      <Input label="Full name" name="name" autoComplete="name" />
      <Input
        label="Work email"
        name="email"
        type="email"
        autoComplete="email"
        placeholder="name@company.com"
        message="The invite goes to this address."
      />
    </div>
  )
}
```

```tsx
"use client"

import * as React from "react"

import { Button, type ButtonStatus } from "@/components/mystic/button"
import { Input } from "@/components/mystic/input"

/** A one-field form: checks the address on leave and on submit. Pass the request as `onInvite`. */
export default function InputFormDemo({
  onInvite = () => new Promise((resolve) => setTimeout(resolve, 1500)),
}: {
  onInvite?: (email: string) => Promise<unknown>
}) {
  const [email, setEmail] = React.useState("")
  const [error, setError] = React.useState("")
  const [status, setStatus] = React.useState<ButtonStatus>("idle")
  const input = React.useRef<HTMLInputElement>(null)

  function check() {
    const problem = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())
      ? ""
      : "Write the full address, like name@company.com"
    setError(problem)
    return !problem
  }

  async function submit(event: React.SyntheticEvent) {
    event.preventDefault()
    if (!check()) return input.current?.focus()
    setStatus("loading")
    try {
      await onInvite(email.trim())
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
      <Input
        ref={input}
        label="Work email"
        type="email"
        autoComplete="email"
        placeholder="name@company.com"
        value={email}
        onValueChange={(value) => {
          setEmail(value)
          setError("")
        }}
        onBlur={() => {
          if (email) check()
        }}
        status={error ? "error" : "idle"}
        message={error}
      />
      <Button
        type="submit"
        fullWidth
        status={status}
        loadingText="Sending"
        successText="Invite sent"
        errorText="Could not send"
      >
        Send invite
      </Button>
    </form>
  )
}
```
