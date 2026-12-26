"use client"

import * as React from "react"
import { Field } from "@base-ui/react/field"

import { cn } from "@/lib/utils"
import {
  cardMask,
  isNumeric,
  placeInMask,
  readMask,
  writeMask,
  type Mask,
} from "@/lib/mystic-masks"
import {
  FieldControl,
  fieldLabel,
  FieldMessage,
  useFieldState,
  useFormReset,
  type FieldStatus,
} from "@/components/mystic/field"
import { StatusIcon } from "@/components/mystic/status-icon"
import { TypedText } from "@/components/mystic/typed-text"

type MaskFieldProps = Omit<
  React.ComponentProps<"input">,
  "type" | "value" | "defaultValue" | "onChange" | "className" | "size"
> & {
  /** Rests inside the field and moves up when there is something to read below it. */
  label: React.ReactNode
  /**
   * What goes where: 0 is a digit, A a letter, * one or the other. All other signs come by themselves. Or a
   * function that finds the mask by what has been typed, such as `cardMask`.
   */
  mask: Mask
  /** Only what is typed, without the signs of the mask: "4242424242424242". */
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** When the last place has been filled. */
  onComplete?: (value: string) => void
  /** Stands in the places that are still empty, and has the shape of the mask: "MM/YY". Without it they are dots. */
  placeholder?: string
  message?: React.ReactNode
  status?: FieldStatus
  /** Applies to the whole field, for example its width. */
  className?: string
}

/** Takes a text with a fixed shape. The signs in between come by themselves, and the places still empty are seen. */
function MaskField({
  label,
  mask,
  value,
  defaultValue = "",
  onValueChange,
  onComplete,
  placeholder,
  message: ownMessage,
  status: ownStatus = "idle",
  name,
  required,
  disabled,
  className,
  ref,
  onKeyDown,
  ...props
}: MaskFieldProps) {
  const { status, message } = useFieldState(name, ownStatus, ownMessage)
  const root = React.useRef<HTMLDivElement>(null)
  const input = React.useRef<HTMLInputElement>(null)
  React.useImperativeHandle(ref, () => input.current!)
  const [inner, setInner] = React.useState(defaultValue)
  const current = readMask(value ?? inner, mask)
  const { text, rest } = writeMask(current, mask)
  /** Signs of the value before the cursor. Those of the mask around them move. */
  const caret = React.useRef<number>(null)

  useFormReset(root, () => setInner(defaultValue))

  React.useLayoutEffect(() => {
    const field = input.current
    const before = caret.current
    caret.current = null
    if (!field || before === null || document.activeElement !== field) return
    const at = placeInMask(before, mask, current)
    field.setSelectionRange(at, at)
  })

  function change(next: string, before: number) {
    caret.current = before
    setInner(next)
    if (next === current) return
    onValueChange?.(next)
    if (writeMask(next, mask).full) onComplete?.(next)
  }

  const hint = placeholder?.slice(text.length)

  return (
    <Field.Root
      ref={root}
      data-slot="mask-field"
      disabled={disabled}
      invalid={status === "error"}
      className={cn("text-start", className)}
    >
      <FieldControl
        data-slot="mask-field-control"
        data-filled={text ? "" : undefined}
        status={status}
        disabled={disabled}
      >
        <Field.Control
          className={cn(
            place,
            // The signs are drawn above it, so they can move. The browser still shows what it offers to fill in
            "absolute inset-0 size-full rounded-[inherit] bg-transparent text-transparent caret-mystic-ink outline-none selection:text-transparent autofill:transition-[background-color] autofill:duration-[99999s] disabled:cursor-not-allowed",
            text
              ? "autofill:[-webkit-text-fill-color:transparent]"
              : "autofill:[-webkit-text-fill-color:var(--mystic-ink)]"
          )}
          // A number and a code run from left to right in every language
          dir="ltr"
          autoComplete="off"
          spellCheck={false}
          autoCapitalize="characters"
          inputMode={isNumeric(mask) ? "numeric" : "text"}
          {...props}
          ref={input}
          type="text"
          required={required}
          aria-required={required || undefined}
          aria-busy={status === "loading" || undefined}
          value={text}
          onChange={(event) => {
            const { value: typed, selectionStart } = event.target
            const next = readMask(typed, mask)
            const at = selectionStart ?? typed.length
            change(
              next,
              Math.min(readMask(typed.slice(0, at), mask).length, next.length)
            )
          }}
          onKeyDown={(event: React.KeyboardEvent<HTMLInputElement>) => {
            onKeyDown?.(event)
            const { selectionStart: from, selectionEnd: to } =
              event.currentTarget
            const back = event.key === "Backspace"
            if (event.defaultPrevented || from === null || from !== to) return
            if (!back && event.key !== "Delete") return
            // A sign of the mask cannot be deleted: it would be back at once. So the one beside it goes
            const beside = text[back ? from - 1 : from]
            if (!beside || /[0-9A-Z]/.test(beside)) return
            event.preventDefault()
            const before = readMask(text.slice(0, from), mask).length
            const cut = back ? before - 1 : before
            if (cut < 0) return
            change(current.slice(0, cut) + current.slice(cut + 1), cut)
          }}
        />
        <TypedText
          text={text}
          input={input}
          className={cn(place, "rtl:justify-end")}
          rest={
            <span
              className={cn(
                "text-mystic-mute opacity-0 transition-opacity duration-200 group-has-[input:focus]/field:opacity-70",
                text && "opacity-70"
              )}
            >
              {hint ??
                rest.map(({ sign, empty }, index) =>
                  empty ? (
                    <span
                      key={index}
                      className="inline-block w-[1ch] text-center opacity-60"
                    >
                      •
                    </span>
                  ) : (
                    <span key={index}>{sign}</span>
                  )
                )}
            </span>
          }
        />
        <Field.Label
          className={cn(
            fieldLabel,
            "group-data-status/field:max-w-[calc(100%-3.75rem)] group-has-[input:focus]/field:-translate-y-2 group-has-[input:focus]/field:scale-[.857] group-has-[input:focus]/field:not-group-data-[status=error]/field:text-mystic-ink group-data-filled/field:-translate-y-2 group-data-filled/field:scale-[.857]"
          )}
        >
          {label}
        </Field.Label>
        {status === "idle" ? null : (
          <StatusIcon
            status={status}
            className="pointer-events-none absolute end-(--mystic-pad) top-[calc(0.9375rem+var(--mystic-half))] text-mystic-mute"
          />
        )}
      </FieldControl>
      {name ? (
        <input type="hidden" name={name} value={current} disabled={disabled} />
      ) : null}
      <FieldMessage status={status}>{message}</FieldMessage>
    </Field.Root>
  )
}

/* Where the text stands, for the input and for the signs above it. On touch it is 16px, or iOS zooms the page in */
const place =
  "px-(--mystic-pad) pt-[calc(1.375rem+var(--mystic-half))] pb-[calc(0.375rem+var(--mystic-half))] text-sm/5 tabular-nums [font-kerning:none] group-data-status/field:pe-[calc(2.625rem+var(--mystic-half))] pointer-coarse:text-base/5 rtl:text-end"

export { cardMask, MaskField, type MaskFieldProps }
