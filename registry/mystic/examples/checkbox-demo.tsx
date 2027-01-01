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
        className="px-(--mystic-indent)"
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
