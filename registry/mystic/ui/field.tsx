"use client"

import * as React from "react"
import { flushSync } from "react-dom"
import { Field } from "@base-ui/react/field"

import { cn } from "@/lib/utils"
import { prefersReducedMotion, shake, springTo } from "@/lib/mystic-motion"
import { useTyping } from "@/lib/mystic-typing"

/* What Input, Textarea, Select and the choices share. Not used on its own. */

type FieldStatus = "idle" | "loading" | "success" | "error"

// Browsers show the keyboard ring on every focused text field, even a clicked one.
// So the field remembers what was used last, and keeps the ring for the keyboard.
let pointerLast = false
let pressing = false
if (typeof document !== "undefined") {
  document.addEventListener(
    "pointerdown",
    () => {
      pointerLast = true
      pressing = true
    },
    true
  )
  document.addEventListener("keydown", () => (pointerLast = false), true)
  for (const end of ["pointerup", "pointercancel"]) {
    document.addEventListener(end, () => (pressing = false), true)
  }
}

/** The label rests inside the field, and rises when there is something to read below it. It keeps its color on an error. */
const fieldLabel =
  "pointer-events-none absolute top-[calc(0.875rem+var(--mystic-half))] start-(--mystic-pad) max-w-[calc(100%-2*var(--mystic-pad))] origin-top-left truncate rtl:origin-top-right text-sm/5 text-mystic-mute transition-[translate,scale,color] duration-(--mystic-duration) ease-mystic motion-reduce:transition-none"

type FieldControlProps = React.ComponentProps<"div"> & {
  status: FieldStatus
  disabled?: boolean
}

/** What a Form has found wrong, by the names of its fields. */
const FieldErrors = React.createContext<Record<string, string | undefined>>({})

/** What the field shows: its own status, or what the Form around it says about its name. */
function useFieldState<Status extends FieldStatus>(
  name: string | undefined,
  status: Status,
  message: React.ReactNode
): { status: Status | "error"; message: React.ReactNode } {
  const error = React.useContext(FieldErrors)[name ?? ""]
  return error && status !== "loading" && status !== "error"
    ? { status: "error", message: error }
    : { status, message }
}

/** The surface that the native control lies on. */
function FieldControl({
  status,
  disabled,
  className,
  ...props
}: FieldControlProps) {
  const element = React.useRef<HTMLDivElement>(null)
  useStatusMotion(element, status)
  useTyping(element)

  return (
    <div
      ref={element}
      data-status={status === "idle" ? undefined : status}
      data-disabled={disabled ? "" : undefined}
      className={cn(
        "group/field mystic-field relative h-(--mystic-height-control) rounded-(--mystic-radius-control) selection:bg-mystic-ink/15",
        className
      )}
      onPointerDown={(event) => {
        event.currentTarget.dataset.pointer = ""
      }}
      onFocus={(event) => {
        if (pointerLast) event.currentTarget.dataset.pointer = ""
      }}
      onBlur={(event) => {
        // Leaving the window blurs too, but the field is still the active one
        if (document.activeElement !== event.target) {
          delete event.currentTarget.dataset.pointer
        }
      }}
      {...props}
    />
  )
}

/**
 * Opens and closes on the spring, and keeps the last words while it closes. All of it are spans, as a field can
 * stand in a heading or in a line of text.
 */
function FieldMessage({
  status,
  className,
  children,
}: {
  status: FieldStatus
  /** Moves the text, for a control whose words do not start 16px in. */
  className?: string
  children: React.ReactNode
}) {
  const open = Boolean(children)
  const [last, setLast] = React.useState(children)
  const [swaps, setSwaps] = React.useState(0)
  const [wasOpen, setWasOpen] = React.useState(open)

  const shown = useSteady(open)

  if (wasOpen !== open) setWasOpen(open)
  if (open && children !== last) {
    setLast(children)
    // Only plain text is compared. An element is new on every render
    if (wasOpen && typeof children === "string" && typeof last === "string") {
      setSwaps(swaps + 1)
    }
  }

  const text = cn(
    // 8px from the field, plus the tray where there is one. 4px more below than between
    // neighbours, so that the words belong to their field and not to what comes next
    "block px-(--mystic-pad) pb-1 pt-[calc(var(--mystic-gap)-var(--mystic-half)-4px)] text-[0.8125rem]/5 wrap-anywhere text-mystic-mute",
    status === "error" && "text-mystic-error",
    status === "success" && "text-mystic-success",
    className
  )

  return (
    <span
      className={cn(
        "grid grid-rows-[0fr] opacity-0 [transition:grid-template-rows_var(--mystic-duration)_var(--mystic-ease),opacity_.25s] motion-reduce:transition-none",
        shown && "grid-rows-[1fr] opacity-100"
      )}
    >
      <span aria-live="polite" className="block min-h-0 overflow-clip">
        {open ? (
          <Field.Description
            key={swaps}
            render={<span />}
            className={cn(text, swaps > 0 && "mystic-swap-in")}
          >
            {children}
          </Field.Description>
        ) : (
          <span aria-hidden="true" className={text}>
            {last}
          </span>
        )}
      </span>
    </span>
  )
}

/**
 * Leaving a field for the button below it can open a message, and that would move the button
 * away from under the press. So nothing opens or closes until the press is over.
 */
function useSteady(open: boolean) {
  const [shown, setShown] = React.useState(open)

  React.useLayoutEffect(() => {
    const settle = () => setShown(open)
    if (!pressing) return settle()
    const ends = ["pointerup", "pointercancel"]
    ends.forEach((end) => document.addEventListener(end, settle))
    return () =>
      ends.forEach((end) => document.removeEventListener(end, settle))
  }, [open])

  return shown
}

/** The icon springs in, an error shakes the field, and success calms down after a moment. */
function useStatusMotion(
  control: React.RefObject<HTMLElement | null>,
  status: FieldStatus
) {
  const last = React.useRef(status)

  React.useLayoutEffect(() => {
    const element = control.current
    const from = last.current
    last.current = status
    if (!element || from === status || prefersReducedMotion()) return

    const icon = element.querySelector("[data-slot=status-icon]")
    if (icon && from === "idle") {
      springTo(icon, { transform: ["scale(0.4)", "none"], opacity: [0, 1] })
    }
    if (status === "error") shake(element)
  }, [control, status])

  React.useEffect(() => {
    const element = control.current
    if (!element || status !== "success") return
    const timer = setTimeout(() => {
      element.dataset.calm = ""
    }, 1800)
    return () => {
      clearTimeout(timer)
      delete element.dataset.calm
    }
  }, [control, status])
}

/**
 * A form that is reset puts its native inputs back and tells nobody. React resets a form by itself
 * after its action has run. So the control goes back to its default here, and then the native
 * inputs say the same as what is shown, also when the value belongs to somebody else.
 */
function useFormReset(
  rootRef: React.RefObject<HTMLElement | null>,
  onReset: () => void
) {
  const latest = React.useRef(onReset)
  React.useLayoutEffect(() => {
    latest.current = onReset
  })

  React.useEffect(() => {
    const root = rootRef.current
    const form = root?.closest("form")
    if (!root || !form) return
    let timer: number
    const reset = (event: Event) => {
      // The inputs change only after the event
      timer = window.setTimeout(() => {
        if (event.defaultPrevented) return
        flushSync(() => latest.current())
        const shown = root.querySelectorAll(
          "[role=checkbox], [role=switch], [role=radio]"
        )
        root
          .querySelectorAll<HTMLInputElement>(
            "input[type=checkbox], input[type=radio]"
          )
          .forEach((input, index) => {
            input.checked =
              shown[index]?.getAttribute("aria-checked") === "true"
          })
      })
    }
    form.addEventListener("reset", reset)
    return () => {
      window.clearTimeout(timer)
      form.removeEventListener("reset", reset)
    }
  }, [rootRef])
}

export {
  FieldControl,
  FieldErrors,
  FieldMessage,
  fieldLabel,
  useFieldState,
  useFormReset,
  useStatusMotion,
  type FieldStatus,
}
