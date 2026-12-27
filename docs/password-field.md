# PasswordField

Install: `npx shadcn@latest add @mystic/password-field`

Password field with a show button and a strength meter. Its dots turn into letters one after the other. For a new password, it shows how hard it is to guess.

```tsx
import { PasswordField } from "@/components/mystic/password-field"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `ReactNode` | required | Rests inside the field, moves up on focus |
| `value`, `defaultValue`, `onValueChange` | `string`, `string`, `(value) => void` | `""` | |
| `strength` | `boolean \| ((password) => 0 \| 1 \| 2 \| 3 \| 4)` | `false` | Shows the bar. Only where a password is chosen, never for signing in |
| `avoid` | `string[]` | | What nobody should use in it: the name and the email of the person |
| `strengthLabels` | four strings | `["Weak", "Fair", "Good", "Strong"]` | |
| `strengthLabel`, `showLabel`, `capsLockLabel` | `string` | `"Password strength"`, `"Show password"`, `"Caps Lock is on"` | |
| `message`, `status` | as in Input | | |
| `autoComplete` | `string` | `"current-password"`, with `strength` `"new-password"` | |
| `name`, `required`, `minLength`, `disabled`, `ref` and the rest of an `<input>` | | | The `ref` is the `<input>` |
| `className` | `string` | | Goes to the whole field. Use it for width and grid placement only |

| Export | Notes |
|---|---|
| `strengthOf(password, avoid?)` | The same count from 0 to 4, for a check of your own |

## Behavior

- There is no second field to type the password again. It can be looked at instead.
- The bar is a line that grows with every letter over a row of fine dots. The dots are what is still missing. It keeps its place from the start, so nothing below it moves.
- It is an estimate for the person who types. It looks for known words, rows of keys, repeats and `avoid`. What is allowed is decided on the server, and said in `message`.
- Do not write a list of rules such as "one capital, one number". A long password without them is better than a short one with them.
- The field hides the password again when its form is sent, so the browser keeps it as a password.
- While Caps Lock is on, the line below says so in the place of `message`. An error stays.
- Errors, focus on submit and React Hook Form work exactly as in Input.
- For a code that was sent, use CodeField.

## Examples

```tsx
"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import { Input } from "@/components/mystic/input"
import { PasswordField } from "@/components/mystic/password-field"

/** A new account. The email counts as something that is easy to guess. */
export default function PasswordFieldDemo({
  signUp,
}: {
  signUp: (email: string, password: string) => Promise<{ error?: string }>
}) {
  const [email, setEmail] = React.useState("")
  const [error, setError] = React.useState("")
  const [pending, setPending] = React.useState(false)

  return (
    <form
      noValidate
      className="grid w-full max-w-md gap-(--mystic-gap)"
      onSubmit={async (event) => {
        event.preventDefault()
        const password = String(
          new FormData(event.currentTarget).get("password")
        )
        if (password.length < 10) return setError("Use at least 10 characters.")
        setPending(true)
        const { error = "" } = await signUp(email, password)
        setPending(false)
        setError(error)
      }}
    >
      <Input
        type="email"
        name="email"
        label="Email"
        autoComplete="username"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
      />
      <PasswordField
        name="password"
        label="New password"
        strength
        avoid={[email]}
        status={error ? "error" : "idle"}
        message={error || "At least 10 characters. A few words work well."}
        onValueChange={() => setError("")}
      />
      <Button
        type="submit"
        fullWidth
        status={pending ? "loading" : "idle"}
        loadingText="Creating account"
      >
        Create account
      </Button>
    </form>
  )
}
```
