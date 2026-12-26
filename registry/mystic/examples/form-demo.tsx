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
