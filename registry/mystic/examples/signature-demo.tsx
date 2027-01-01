"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import { Card } from "@/components/mystic/card"
import { Checkbox } from "@/components/mystic/checkbox"
import { Input } from "@/components/mystic/input"
import { Signature } from "@/components/mystic/signature"

/** Signing for a delivery. Who cannot draw with a pointer writes the name and ticks the box. */
export default function SignatureDemo({
  onSign = () => {},
}: {
  onSign?: (signed: { name: string; picture: string | null }) => void
}) {
  const [picture, setPicture] = React.useState<string | null>(null)
  const [typed, setTyped] = React.useState(false)
  const [missing, setMissing] = React.useState(false)

  return (
    <Card title="Received in good order" className="w-full max-w-md">
      <form
        noValidate
        className="grid gap-(--mystic-gap)"
        onSubmit={(event) => {
          event.preventDefault()
          const name = String(new FormData(event.currentTarget).get("name"))
          if (!name || !(picture || typed)) return setMissing(true)
          onSign({ name, picture })
        }}
      >
        <Input label="Full name" name="name" autoComplete="name" />
        <Signature
          label="Sign here"
          disabled={typed}
          onValueChange={(picture) => {
            setPicture(picture)
            setMissing(false)
          }}
          status={missing ? "error" : "idle"}
          message={
            missing ? "Fill in your name, and sign or tick the box." : undefined
          }
        />
        <Checkbox
          className="px-(--mystic-indent)"
          label="My name counts as my signature"
          checked={typed}
          onCheckedChange={(typed) => {
            setTyped(typed)
            setMissing(false)
          }}
        />
        <Button type="submit" fullWidth>
          Confirm
        </Button>
      </form>
    </Card>
  )
}
