"use client"

import * as React from "react"
import { Field } from "@base-ui/react/field"

import { cn } from "@/lib/utils"
import { useTyping } from "@/lib/mystic-typing"
import { FieldMessage, useStatusMotion } from "@/components/mystic/field"
import { PencilIcon } from "@/components/mystic/icons"
import { StatusIcon } from "@/components/mystic/status-icon"

type InlineEditProps = Omit<
  React.ComponentProps<"input">,
  "value" | "defaultValue" | "onChange" | "className" | "size" | "type" | "ref"
> & {
  /** Names the text, such as "Project name". It is not shown. */
  label: string
  value?: string
  defaultValue?: string
  /**
   * With the new text, on Enter or when the person goes on. Return a promise, and the text waits for it.
   * Give a sentence back to refuse it: it is shown below, and the text stays open.
   */
  onSave?: (
    value: string
  ) => string | void | undefined | Promise<string | void | undefined>
  /** Shown while there is no text. */
  placeholder?: string
  /** Without a text, the old one comes back. */
  required?: boolean
  /** Several lines. Enter begins a new one, and Ctrl Enter saves. */
  multiline?: boolean
  /** Shown when the promise was rejected. */
  errorText?: string
  ref?: React.Ref<HTMLInputElement | HTMLTextAreaElement>
  /** Applies to the text: its size and its weight. It takes over those of the line it stands in. */
  className?: string
}

type Phase = "idle" | "loading" | "success" | "error"

/** Text that is changed where it stands. It looks like text until someone comes to it, and nothing moves. */
function InlineEdit({
  label,
  value: ownValue,
  defaultValue = "",
  onSave,
  placeholder,
  required,
  multiline,
  errorText = "Couldn't save. Try again.",
  disabled,
  ref,
  className,
  onKeyDown,
  onBlur,
  ...props
}: InlineEditProps) {
  const [inner, setInner] = React.useState(defaultValue)
  const saved = ownValue ?? inner
  const [draft, setDraft] = React.useState<string | null>(null)
  const [phase, setPhase] = React.useState<Phase>("idle")
  const [refusal, setRefusal] = React.useState<string | null>(null)
  const control = React.useRef<HTMLSpanElement>(null)
  const field = React.useRef<HTMLInputElement & HTMLTextAreaElement>(null)
  React.useImperativeHandle(ref, () => field.current!)
  const run = React.useRef(0)
  // Enter leaves the field, and leaving saves too. Escape leaves it as well, without that
  const done = React.useRef(false)
  useStatusMotion(control, phase)
  useTyping(control)

  const text = draft ?? saved
  const loading = phase === "loading"

  React.useEffect(() => {
    if (phase !== "success") return
    const timer = window.setTimeout(() => setPhase("idle"), 1600)
    return () => window.clearTimeout(timer)
  }, [phase])

  async function save(byKey: boolean) {
    const next = multiline ? text.trimEnd() : text.trim()
    if (next === saved || (required && !next)) return cancel()
    const mine = ++run.current
    const answer = onSave?.(next)
    let no: string | void | undefined
    if (answer instanceof Promise) {
      setDraft(next)
      setRefusal(null)
      setPhase("loading")
      no = await answer.catch(() => errorText)
    } else no = answer
    if (mine !== run.current) return
    if (no) {
      setDraft(next)
      setRefusal(no)
      setPhase("error")
      // Whoever went on to something else is not called back
      const at = document.activeElement
      if (byKey && (at === document.body || at === field.current))
        requestAnimationFrame(() => field.current?.focus())
      return
    }
    setInner(next)
    setDraft(null)
    setRefusal(null)
    // What was there at once needs no sign
    setPhase(answer instanceof Promise ? "success" : "idle")
  }

  function cancel() {
    run.current++
    setDraft(null)
    setRefusal(null)
    setPhase("idle")
  }

  const Control = multiline ? "textarea" : "input"
  return (
    <Field.Root
      // It can stand in a heading or in a line of text, so there is no <div> in it
      render={<span />}
      data-slot="inline-edit"
      disabled={disabled}
      invalid={phase === "error"}
      className={cn("block max-w-full min-w-0 text-start", className)}
    >
      <span
        ref={control}
        data-status={phase === "idle" ? undefined : phase}
        data-disabled={disabled ? "" : undefined}
        data-icon-trigger=""
        onPointerDown={(event) => {
          event.currentTarget.dataset.pointer = ""
        }}
        onBlur={(event) => {
          if (document.activeElement !== event.target)
            delete event.currentTarget.dataset.pointer
        }}
        className={cn(
          // The surface reaches 8px past the text on all sides, so the text starts where everything around it does
          "group/edit relative -my-[calc(0.375rem+var(--mystic-half))] -ms-2 max-w-[calc(100%+0.5rem)] rounded-(--mystic-radius-small) py-[calc(0.375rem+var(--mystic-half))] ps-2 pe-8.5 [transition:background-color_.28s_ease,box-shadow_.28s_ease] pointer-coarse:text-[max(1em,1rem)]",
          multiline ? "grid" : "inline-grid",
          !disabled &&
            "focus-within:mystic-field data-[status=error]:mystic-field hover:bg-(--mystic-ghost-hover)"
        )}
      >
        {/* The same words once more: they give the field its size */}
        <span
          aria-hidden="true"
          className={cn(
            "invisible col-start-1 row-start-1 min-h-lh min-w-4 overflow-clip [font-kerning:none] [font-variant-ligatures:none]",
            multiline ? "wrap-anywhere whitespace-pre-wrap" : "whitespace-pre"
          )}
        >
          {text || placeholder}
          {/* A last line without a letter counts too */}
          {multiline ? "\u200b" : null}
        </span>
        <Field.Control
          render={<Control rows={multiline ? 1 : undefined} />}
          // Names are not in the dictionary
          spellCheck={multiline}
          placeholder={placeholder}
          {...(props as React.ComponentProps<"input">)}
          ref={field}
          aria-label={label}
          aria-busy={loading || undefined}
          readOnly={loading}
          enterKeyHint={multiline ? undefined : "done"}
          value={text}
          onValueChange={(next) => {
            setDraft(next)
            // It is about what stood there before
            if (phase !== "idle") {
              setPhase("idle")
              setRefusal(null)
            }
          }}
          onKeyDown={(event: React.KeyboardEvent<HTMLInputElement>) => {
            onKeyDown?.(event)
            if (event.defaultPrevented || event.nativeEvent.isComposing) return
            if (event.key === "Escape") {
              // The dialog around it stays open
              event.stopPropagation()
              event.preventDefault()
              done.current = true
              cancel()
              event.currentTarget.blur()
            }
            if (
              event.key === "Enter" &&
              (!multiline || event.ctrlKey || event.metaKey)
            ) {
              // It must not send the form around it
              event.preventDefault()
              done.current = true
              event.currentTarget.blur()
              save(true)
            }
          }}
          onBlur={(event: React.FocusEvent<HTMLInputElement>) => {
            onBlur?.(event)
            // Another window came to the front, and this is still where the person is
            if (document.activeElement === event.target) return
            if (!done.current && !loading) save(false)
            done.current = false
          }}
          className="absolute inset-0 size-full resize-none overflow-clip rounded-[inherit] bg-transparent selection:bg-mystic-ink/15 py-[calc(0.375rem+var(--mystic-half))] ps-2 pe-8.5 text-ellipsis text-inherit caret-mystic-ink outline-none [font:inherit] [font-kerning:none] [font-variant-ligatures:none] [letter-spacing:inherit] placeholder:text-mystic-mute not-focus:cursor-pointer disabled:cursor-not-allowed pointer-coarse:-top-1.5 pointer-coarse:h-[calc(100%+.75rem)] pointer-coarse:py-[calc(.75rem+var(--mystic-half))]"
        />
        <span className="pointer-events-none absolute end-2 top-[calc(0.375rem+var(--mystic-half))] grid h-lh w-4.5 place-items-center text-mystic-mute">
          {phase === "idle" ? (
            disabled ? null : (
              <PencilIcon className="col-start-1 row-start-1 size-4 opacity-0 transition-opacity duration-200 group-focus-within/edit:opacity-0! group-hover/edit:opacity-100 pointer-coarse:opacity-60" />
            )
          ) : (
            <StatusIcon status={phase} />
          )}
        </span>
      </span>
      <FieldMessage
        status={phase === "error" ? "error" : "idle"}
        className="px-0 text-start text-[0.8125rem]/5 font-normal tracking-normal"
      >
        {refusal}
      </FieldMessage>
    </Field.Root>
  )
}

export { InlineEdit, type InlineEditProps }
