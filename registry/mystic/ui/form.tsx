"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { prefersReducedMotion } from "@/lib/mystic-motion"
import { Button, type ButtonProps } from "@/components/mystic/button"
import { FieldErrors } from "@/components/mystic/field"
import { RollingNumber } from "@/components/mystic/rolling-number"

/** What is wrong, by the names of the fields. */
type FormErrors<Name extends string = string> = Partial<Record<Name, string>>

/** Gets what the field would send, and everything else in the form. Says what is wrong, or nothing. */
type FormRule = (
  value: string,
  data: FormData
) => string | false | null | undefined

type FormProps<Name extends string = string> = Omit<
  React.ComponentProps<"form">,
  "onSubmit" | "noValidate"
> & {
  /** One for each field that has to be more than filled in, by its `name`. */
  rules?: Partial<Record<Name, FormRule>>
  /**
   * Only called when nothing is missing. While its promise is on the way, the FormButton shows it. What it gives
   * back are errors that only the server knows, by the names of the fields.
   */
  onSubmit?: (
    data: FormData,
    form: HTMLFormElement
  ) => void | FormErrors<Name> | Promise<void | FormErrors<Name>>
  /** The words of the checks that every field brings along, for another language. */
  texts?: Partial<typeof english>
}

const english = {
  missing: "This is still missing",
  email: "This address is not complete",
  url: "This link is not complete",
  other: "This does not fit",
}

type Progress = "idle" | "loading" | "success" | "failed"

const FormContext = React.createContext<{ left: number; progress: Progress }>({
  left: 0,
  progress: "idle",
})

/**
 * Looks at all fields when it is sent, and shows each of them what is missing. Then it goes to the first one, and
 * takes every message away as soon as its field is right.
 */
function Form<Name extends string = string>({
  rules,
  onSubmit,
  texts,
  className,
  children,
  ref,
  ...props
}: FormProps<Name>) {
  const element = React.useRef<HTMLFormElement>(null)
  React.useImperativeHandle(ref, () => element.current!)
  const [errors, setErrors] = React.useState<FormErrors>({})
  const [progress, setProgress] = React.useState<Progress>("idle")
  /** What the server did not want, and with which value. Only another one can be right. */
  const refused = React.useRef(
    new Map<string, [error: string, value: string]>()
  )
  /** Counts up when somebody has to be taken to the first error. */
  const [asked, setAsked] = React.useState(0)

  const wrong = (form: HTMLFormElement) => {
    const words = { ...english, ...texts }
    const data = new FormData(form)
    const found: FormErrors = {}
    for (const field of form.elements) {
      const name = nameOf(field, form)
      if (!name || found[name] || !("validity" in field)) continue
      const { validity } = field as HTMLInputElement
      if (validity.valid || field.matches(":disabled")) continue
      found[name] = validity.valueMissing
        ? words.missing
        : validity.typeMismatch
          ? (field as HTMLInputElement).type === "url"
            ? words.url
            : words.email
          : words.other
    }
    for (const [name, rule] of Object.entries(rules ?? {}) as [
      string,
      FormRule | undefined,
    ][]) {
      const error = found[name] ? null : rule?.(textOf(data, name), data)
      if (error) found[name] = error
    }
    for (const [name, [error, value]] of refused.current) {
      if (valueOf(data, name) !== value) refused.current.delete(name)
      else found[name] ??= error
    }
    return found
  }

  async function send(event: React.FormEvent<HTMLFormElement>) {
    const form = event.currentTarget
    const found = wrong(form)
    setErrors(found)
    if (Object.keys(found).length) {
      event.preventDefault()
      return setAsked((times) => times + 1)
    }
    if (!onSubmit) return
    event.preventDefault()
    if (progress === "loading") return
    const data = new FormData(form)
    try {
      const result = onSubmit(data, form)
      if (result instanceof Promise) setProgress("loading")
      const refusal = await result
      const names = Object.entries(refusal ?? {}) as [string, string][]
      if (!names.length) return setProgress("success")
      refused.current = new Map(
        names.map(([name, error]) => [name, [error, valueOf(data, name)]])
      )
      setErrors(Object.fromEntries(names))
      setProgress("idle")
      setAsked((times) => times + 1)
    } catch (error) {
      setProgress("failed")
      // Nobody else would hear of it
      console.error(error)
    }
  }

  // The result has been read by then, and the button says again what it does
  React.useEffect(() => {
    if (progress !== "success" && progress !== "failed") return
    const timer = setTimeout(() => setProgress("idle"), 2600)
    return () => clearTimeout(timer)
  }, [progress])

  React.useEffect(() => {
    if (asked && element.current) goToFirst(element.current)
  }, [asked])

  // A message goes as soon as its field is right. A new one only comes when the form is sent again
  const left = Object.keys(errors).length
  const recheck = React.useEffectEvent(() => {
    const form = element.current
    if (!form) return
    const found = wrong(form)
    const next = Object.fromEntries(
      Object.keys(errors).flatMap((name) =>
        found[name] ? [[name, found[name]]] : []
      )
    )
    if (JSON.stringify(next) !== JSON.stringify(errors)) setErrors(next)
  })
  React.useEffect(() => {
    const form = element.current
    if (!form || !left) return
    let frame = 0
    const look = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => recheck())
    }
    form.addEventListener("input", look)
    form.addEventListener("change", look)
    // Most fields are more than an input. What they send stands in a hidden one, which says nothing when it changes
    const hidden = new MutationObserver(look)
    hidden.observe(form, {
      subtree: true,
      childList: true,
      attributeFilter: ["value", "aria-checked"],
    })
    return () => {
      cancelAnimationFrame(frame)
      form.removeEventListener("input", look)
      form.removeEventListener("change", look)
      hidden.disconnect()
    }
  }, [left])

  const state = React.useMemo(() => ({ left, progress }), [left, progress])
  return (
    <form
      ref={element}
      data-slot="form"
      // The browser would put its own bubbles over the page
      noValidate
      onSubmit={send}
      className={cn("grid gap-(--mystic-gap) text-start", className)}
      {...props}
      onReset={(event) => {
        props.onReset?.(event)
        refused.current.clear()
        setErrors({})
      }}
    >
      <FormContext value={state}>
        <FieldErrors value={errors}>{children}</FieldErrors>
      </FormContext>
    </form>
  )
}

type FormButtonProps = Omit<ButtonProps, "type" | "status" | "errorText"> & {
  /** What it says while something is missing. */
  leftText?: (left: number) => string
  /** What it says when sending did not work. */
  failedText?: React.ReactNode
}

/**
 * Sends the form. While something is missing it says how much is left, and a press goes to the next of them.
 * Needs no status of its own.
 */
function FormButton({
  leftText = (left) => `${left} still to fix`,
  failedText = "Try again",
  children,
  ...props
}: FormButtonProps) {
  const { left, progress } = React.useContext(FormContext)
  // On its way out it still says what it said
  const [last, setLast] = React.useState(left)
  if (left && last !== left) setLast(left)

  return (
    <Button
      {...props}
      type="submit"
      status={
        progress === "loading" || progress === "success"
          ? progress
          : left || progress === "failed"
            ? "error"
            : "idle"
      }
      errorText={
        progress === "failed" ? (
          failedText
        ) : (
          <RollingNumber value={last}>{leftText(last)}</RollingNumber>
        )
      }
    >
      {children}
    </Button>
  )
}

/** A hidden input that only exists for the browser has no name of its own. The one it stands for is in the same field. */
function nameOf(field: Element, form: HTMLFormElement) {
  const own =
    field.getAttribute("name") ??
    field.closest("[data-name]")?.getAttribute("data-name")
  if (own) return own
  for (
    let box = field.parentElement;
    box && box !== form;
    box = box.parentElement
  ) {
    const names = new Set(
      [...box.querySelectorAll("input[name]")].map((other) =>
        other.getAttribute("name")
      )
    )
    if (names.size === 1) return [...names][0]
    if (names.size) return null
  }
  return null
}

const textOf = (data: FormData, name: string) => {
  const value = data.get(name)
  return typeof value === "string" ? value : (value?.name ?? "")
}

/** Everything that is sent under a name, to know whether it has changed. */
const valueOf = (data: FormData, name: string) =>
  data
    .getAll(name)
    .map((value) => (typeof value === "string" ? value : value.name))
    .join("\n")

const stops =
  "input:not([type=hidden], [aria-hidden=true], [tabindex='-1']), button, textarea, select, [tabindex='0']"

/** The first field with an error takes the keyboard, and comes into the middle of the window if it is not in sight. */
function goToFirst(form: HTMLFormElement) {
  const field = form.querySelector("[data-invalid]:not(form)")
  const box = field?.closest("[data-slot]")
  const stop = field?.matches(stops)
    ? (field as HTMLElement)
    : (box ?? field)?.querySelector<HTMLElement>(stops)
  if (!stop) return
  stop.focus({ preventScroll: true })
  const { top, bottom } = stop.getBoundingClientRect()
  if (top > 80 && bottom < innerHeight - 40) return
  stop.scrollIntoView({
    block: "center",
    behavior: prefersReducedMotion() ? "auto" : "smooth",
  })
}

export {
  Form,
  FormButton,
  type FormButtonProps,
  type FormErrors,
  type FormProps,
  type FormRule,
}
