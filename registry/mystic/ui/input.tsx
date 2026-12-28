"use client"

import * as React from "react"
import { Field } from "@base-ui/react/field"

import { cn } from "@/lib/utils"
import {
  FieldControl,
  fieldLabel,
  FieldMessage,
  useFieldState,
  type FieldStatus,
} from "@/components/mystic/field"
import { StatusIcon } from "@/components/mystic/status-icon"

type InputStatus = FieldStatus

type InputProps = Omit<
  React.ComponentProps<typeof Field.Control>,
  "className" | "render"
> & {
  /** Rests inside the field and moves up when there is something to read below it. */
  label: React.ReactNode
  /** One line under the field: help, or what the status means. Makes its own room. */
  message?: React.ReactNode
  status?: InputStatus
  /** Applies to the whole field, for example its width. */
  className?: string
}

function Input({
  label,
  message: ownMessage,
  status: ownStatus = "idle",
  className,
  disabled,
  name,
  placeholder,
  ...props
}: InputProps) {
  const { status, message } = useFieldState(name, ownStatus, ownMessage)
  return (
    <Field.Root
      data-slot="input"
      name={name}
      disabled={disabled}
      invalid={status === "error"}
      className={cn("text-start", className)}
    >
      <FieldControl
        data-slot="input-control"
        status={status}
        disabled={disabled}
      >
        <Field.Control
          // The label reads :placeholder-shown, so there always has to be one.
          // On touch the text is 16px, or iOS zooms the page in.
          // Without pairs and ligatures, or the letters would stand elsewhere than while they move
          placeholder={placeholder || " "}
          aria-busy={status === "loading" || undefined}
          className="peer absolute inset-0 size-full rounded-[inherit] bg-transparent px-(--mystic-pad) pt-[calc(1.375rem+var(--mystic-half))] pb-[calc(0.375rem+var(--mystic-half))] text-sm/5 text-inherit caret-mystic-ink outline-none not-focus:transition-[color] not-focus:delay-120 not-focus:duration-150 not-focus:placeholder-shown:text-transparent motion-reduce:transition-none placeholder:text-mystic-mute placeholder:opacity-0 placeholder:transition-opacity placeholder:duration-200 autofill:transition-[background-color] autofill:duration-[99999s] autofill:[-webkit-text-fill-color:var(--mystic-ink)] group-data-status/field:pe-[calc(2.625rem+var(--mystic-half))] pointer-coarse:text-base/5 [font-kerning:none] [font-variant-ligatures:none] focus:placeholder:opacity-85 disabled:cursor-not-allowed"
          {...props}
        />
        <Field.Label
          className={cn(
            fieldLabel,
            "group-data-status/field:max-w-[calc(100%-3.75rem)] peer-focus:-translate-y-2 peer-focus:scale-[.857] peer-focus:not-group-data-[status=error]/field:text-mystic-ink peer-autofill:-translate-y-2 peer-autofill:scale-[.857] peer-not-placeholder-shown:-translate-y-2 peer-not-placeholder-shown:scale-[.857]"
          )}
        >
          {label}
        </Field.Label>
        {status === "idle" ? null : (
          <StatusIcon
            status={status}
            className="pointer-events-none absolute top-[calc(0.9375rem+var(--mystic-half))] end-(--mystic-pad) text-mystic-mute"
          />
        )}
      </FieldControl>
      <FieldMessage status={status}>{message}</FieldMessage>
    </Field.Root>
  )
}

export { Input, type InputProps, type InputStatus }
