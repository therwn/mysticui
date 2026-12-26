# PhoneField

Install: `npx shadcn@latest add @mystic/phone-field`

Takes a phone number of any country, in one field. The digits stand in their groups while they are typed, and a pasted number finds its country.

```tsx
import { PhoneField } from "@/components/mystic/phone-field"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `ReactNode` | required | |
| `value`, `defaultValue`, `onValueChange` | `string` | `""` | The whole number with its country: `"+905321234567"`. `""` without a number |
| `defaultCountry` | `string` | `"US"` | Two letters. Where a number without a code belongs |
| `countries` | `string[]` | all | Only these, in this order. With a single one there is nothing to choose |
| `first` | `string[]` | | These at the top, then all others by their names: `["TR", "DE"]` |
| `message`, `status` | as in Input | | |
| `countryLabel`, `searchLabel`, `empty` | | `"Country"`, `"Search countries"`, `"No country found"` | For another language |
| `name`, `required`, `disabled`, `ref`, `onBlur` and the rest of an `<input>` | | | The form gets the same text as `value`. The `ref` is the `<input>` |
| `className` | `string` | | Goes to the whole field. Use it for width and grid placement only |

From `@/lib/mystic-phones`, also on the server:

| Export | Notes |
|---|---|
| `isWholePhone(value)` | Whether it is as long as a number of its country has to be |
| `formatPhone(value)` | For reading: `"+90 532 123 45 67"` |

## Behavior

- Save and compare the text as it is. Do not take out spaces, do not keep the country in a field of its own, and do not put a Select for the code beside it.
- `"0532 123 45 67"`, `"+90 (532) 123-4567"` and `"0090532…"` all become the same number. A zero that is only dialled inside the country falls away.
- `onValueChange` is called on every key, so the number may not be whole yet. Ask `isWholePhone` when the form is sent or on `onBlur`, never while someone types.
- Only a message to the number shows that it is real. For signing in, follow with a CodeField.
- There are no flags: a flag is not a language, and Windows does not draw them. The countries have their names in the language of the page.
- `defaultCountry` is where a number starts, `first` is what stands at the top of the list, and `countries` leaves all others out. The list opens at the country that is set.
- Set `defaultCountry` to where most people are. The address of a request can tell, for example `request.headers.get("cf-ipcountry")` on Cloudflare.
- A digit rises into its place when it is typed and falls when it is taken back, and those behind it glide. The text of the `<input>` is transparent for that, with the digits drawn above it: do not give the input a color through its props. With reduced motion the digits just stand there.
- Errors, focus on submit and React Hook Form work exactly as in Input.

## Examples

```tsx
"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import { PhoneField } from "@/components/mystic/phone-field"
import { isWholePhone } from "@/lib/mystic-phones"

/** Asks for a number to send a code to. */
export default function PhoneFieldDemo({
  country = "US",
  onSend = () => {},
}: {
  /** Where the person is, if the server knows it. */
  country?: string
  onSend?: (phone: string) => void
}) {
  const [phone, setPhone] = React.useState("")
  const [error, setError] = React.useState("")
  const field = React.useRef<HTMLInputElement>(null)

  return (
    <form
      noValidate
      className="grid w-full max-w-md gap-(--mystic-gap)"
      onSubmit={(event) => {
        event.preventDefault()
        if (isWholePhone(phone)) return onSend(phone)
        setError("This number looks too short.")
        field.current?.focus()
      }}
    >
      <PhoneField
        ref={field}
        label="Mobile number"
        name="phone"
        defaultCountry={country}
        value={phone}
        onValueChange={(phone) => {
          setPhone(phone)
          setError("")
        }}
        status={error ? "error" : "idle"}
        message={error || "We send a code to it."}
      />
      <Button type="submit" fullWidth>
        Send code
      </Button>
    </form>
  )
}
```
