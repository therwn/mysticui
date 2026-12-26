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
