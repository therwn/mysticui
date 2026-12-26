# Form

Install: `npx shadcn@latest add @mystic/form`

Checks the fields when it is sent, says at each of them what is wrong, and goes to the first one. Its button knows how much is left and whether it is being sent.

```tsx
import { Form, FormButton } from "@/components/mystic/form"
```

## Props of Form

| Prop | Type | Default | Notes |
|---|---|---|---|
| `rules` | `{ [name]: (value: string, data: FormData) => string \| false \| undefined }` | | What a field has to be beyond filled in. Gives back the message, or nothing if it is right |
| `onSubmit` | `(data: FormData, form) => void \| errors \| Promise` | | Only called when nothing is wrong. Gives back what the server did not like: `{ email: "Taken already" }` |
| `texts` | `{ missing, email, url, other }` | English | The messages of the checks that the fields bring along |
| `className` | `string` | | It is a grid with `gap-(--mystic-gap)` |

`onSubmit` gets the data, not an event: there is no `preventDefault()` to call. Without `onSubmit` the browser sends the form to its `action`.

## Props of FormButton

All of Button except `status`, `type` and `errorText`, and:

| Prop | Type | Default | Notes |
|---|---|---|---|
| `successText` | `ReactNode` | | What is true now: "Account created" |
| `leftText` | `(left: number) => string` | `"2 still to fix"` | |
| `failedText` | `ReactNode` | `"Try again"` | When the promise was rejected |

## Behavior

- Every Mystic field inside takes part through its `name`. No `Controller`, no `register`, no `FormField` around it, and no `status` or `message` for errors: Form sets both. Give each field a `name`, or it is neither checked nor sent.
- `required` and `type="email"` on a field are enough for the usual checks. Do not repeat them in `rules`.
- Nothing is said while somebody fills it in for the first time. After it was sent, a message goes as soon as its field is right.
- An error from `onSubmit` stays until that field has another value.
- `data` is what the browser sends: text. `data.getAll(name)` for a CheckboxGroup, a TagField or a range of dates. A Switch or a Checkbox that is off is not in it.
- If the promise is rejected, the button offers to try again. Tell why in a toast or an Alert if you know it.
- When all is saved and the person stays on the page, the button says so for a moment. Lead them on yourself if there is a next page.
- A plain `<input>` or a component of another library is checked too, but shows nothing by itself. Give it a message of your own.
- The server has to check everything again. This is for people, not for safety.

## Examples

```tsx
"use client"

import { Checkbox } from "@/components/mystic/checkbox"
import { Form, FormButton } from "@/components/mystic/form"
import { Input } from "@/components/mystic/input"
import { PasswordField } from "@/components/mystic/password-field"

/** Send it empty to see what it does. Only taken@example.com is refused by the server. */
export default function FormDemo({
  signUp = async (data: FormData) => {
    await new Promise((resolve) => setTimeout(resolve, 1000))
    return data.get("email") !== "taken@example.com"
  },
}: {
  signUp?: (data: FormData) => Promise<boolean>
}) {
  return (
    <Form
      className="w-full max-w-sm"
      rules={{
        password: (value) => value.length < 8 && "Use at least 8 characters",
      }}
      onSubmit={async (data) => {
        if (!(await signUp(data)))
          return { email: "This address has an account already" }
      }}
    >
      <Input label="Full name" name="name" autoComplete="name" required />
      <Input
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        required
      />
      <PasswordField label="Password" name="password" required />
      <Checkbox label="I accept the terms" name="terms" required />
      <FormButton fullWidth successText="Account created">
        Create account
      </FormButton>
    </Form>
  )
}
```
