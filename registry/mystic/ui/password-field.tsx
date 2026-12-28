"use client"

import * as React from "react"
import { flushSync } from "react-dom"
import { Field } from "@base-ui/react/field"

import { cn } from "@/lib/utils"
import { prefersReducedMotion, springTo } from "@/lib/mystic-motion"
import {
  FieldControl,
  fieldLabel,
  FieldMessage,
  useFieldState,
  useFormReset,
  type FieldStatus,
} from "@/components/mystic/field"
import { EyeMark } from "@/components/mystic/marks"
import { StatusIcon } from "@/components/mystic/status-icon"

/** 0 is an empty field, 4 is strong. */
type Strength = 0 | 1 | 2 | 3 | 4

type PasswordFieldProps = Omit<
  React.ComponentProps<"input">,
  "type" | "value" | "defaultValue" | "className"
> & {
  /** Rests inside the field and moves up when there is something to read below it. */
  label: React.ReactNode
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /**
   * Shows how hard it is to guess. For a password that is being chosen, never for signing in.
   * `true` counts by itself, or pass a function of your own.
   */
  strength?: boolean | ((password: string) => Strength)
  /** What nobody should use in it, such as the name and the email of the person. */
  avoid?: readonly string[]
  /** From weak to strong. */
  strengthLabels?: readonly [string, string, string, string]
  /** Names the bar for screen readers. */
  strengthLabel?: string
  /** Names the button with the eye. It is a toggle, so the name stays the same. */
  showLabel?: string
  /** Said below the field while the key is on. */
  capsLockLabel?: string
  /** One line under the field: help, or what the status means. Makes its own room. */
  message?: React.ReactNode
  status?: FieldStatus
  /** Applies to the whole field, for example its width. */
  className?: string
}

/** A password that can be looked at. Its dots turn into letters one after the other. */
function PasswordField({
  label,
  value,
  defaultValue = "",
  onValueChange,
  strength = false,
  avoid,
  strengthLabels = ["Weak", "Fair", "Good", "Strong"],
  strengthLabel = "Password strength",
  showLabel = "Show password",
  capsLockLabel = "Caps Lock is on",
  message: ownMessage,
  status: ownStatus = "idle",
  autoComplete = strength ? "new-password" : "current-password",
  className,
  name,
  id,
  disabled,
  placeholder,
  onBlur,
  onKeyDown,
  onKeyUp,
  ref,
  ...props
}: PasswordFieldProps) {
  const { status, message } = useFieldState(name, ownStatus, ownMessage)
  const root = React.useRef<HTMLDivElement>(null)
  const input = React.useRef<HTMLInputElement>(null)
  const letters = React.useRef<HTMLSpanElement>(null)
  const [inner, setInner] = React.useState(defaultValue)
  const [revealed, setRevealed] = React.useState(false)
  const [caps, setCaps] = React.useState(false)
  useFormReset(root, () => {
    setInner(defaultValue)
    setRevealed(false)
  })

  const current = value ?? inner
  const guess = strength === true ? guessOf(current, avoid) : null
  const level =
    typeof strength === "function" ? strength(current) : (guess?.level ?? 0)

  const setRef = React.useCallback(
    (node: HTMLInputElement | null) => {
      input.current = node
      if (typeof ref === "function") return ref(node)
      if (ref) ref.current = node
    },
    [ref]
  )

  function reveal(next: boolean) {
    const field = input.current
    // Some browsers put the cursor at the start when the type changes
    const [from, to] = [field?.selectionStart, field?.selectionEnd]
    flushSync(() => setRevealed(next))
    if (field && document.activeElement === field)
      field.setSelectionRange(from ?? null, to ?? null)
    turnOver(field, letters.current, next)
  }

  // Sent as plain text, the browser would keep it with everything else that was ever typed there
  React.useEffect(() => {
    const form = input.current?.form
    if (!form || !revealed) return
    const hide = () => flushSync(() => setRevealed(false))
    form.addEventListener("submit", hide, true)
    return () => form.removeEventListener("submit", hide, true)
  }, [revealed])

  const seeCaps = (event: React.KeyboardEvent) =>
    // Some keyboards on phones send events without it
    setCaps(event.getModifierState?.("CapsLock") ?? false)

  return (
    <Field.Root
      ref={root}
      data-slot="password-field"
      name={name}
      disabled={disabled}
      invalid={status === "error"}
      className={cn("text-start", className)}
    >
      <FieldControl
        data-slot="password-field-control"
        status={status}
        disabled={disabled}
      >
        <Field.Control
          id={id}
          type={revealed ? "text" : "password"}
          // The label reads :placeholder-shown, so there always has to be one.
          // On touch the text is 16px, or iOS zooms the page in.
          // Without pairs and ligatures, or the letters would stand elsewhere than while they turn over
          placeholder={placeholder || " "}
          autoComplete={autoComplete}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          aria-busy={status === "loading" || undefined}
          className="peer absolute inset-0 size-full rounded-[inherit] bg-transparent ps-(--mystic-pad) pe-[calc(2.75rem+var(--mystic-step))] pt-[calc(1.375rem+var(--mystic-half))] pb-[calc(0.375rem+var(--mystic-half))] text-sm/5 text-inherit caret-mystic-ink outline-none placeholder:text-mystic-mute placeholder:opacity-0 placeholder:transition-opacity placeholder:duration-200 autofill:transition-[background-color] autofill:duration-[99999s] autofill:[-webkit-text-fill-color:var(--mystic-ink)] data-turning:[-webkit-text-fill-color:transparent] group-data-status/field:pe-[calc(4.375rem+var(--mystic-step))] pointer-coarse:text-base/5 [font-kerning:none] [font-variant-ligatures:none] focus:placeholder:opacity-85 disabled:cursor-not-allowed [&::-ms-reveal]:hidden"
          {...props}
          ref={setRef}
          value={current}
          onValueChange={(next) => {
            stopTurning(input.current, letters.current)
            setInner(next)
            onValueChange?.(next)
          }}
          onKeyDown={(event) => {
            seeCaps(event)
            onKeyDown?.(event)
          }}
          onKeyUp={(event) => {
            seeCaps(event)
            onKeyUp?.(event)
          }}
          onBlur={(event) => {
            setCaps(false)
            onBlur?.(event)
          }}
        />
        {/* The letters on their way, in the middle as those of the input. Empty whenever nothing turns over */}
        <span
          ref={letters}
          aria-hidden="true"
          className="pointer-events-none absolute start-(--mystic-pad) end-[calc(2.75rem+var(--mystic-step))] inset-y-0 flex items-center overflow-clip pt-[calc(1.375rem+var(--mystic-half))] pb-[calc(0.375rem+var(--mystic-half))] text-sm leading-[normal] whitespace-pre [font-kerning:none] [font-variant-ligatures:none] group-data-status/field:end-[calc(4.375rem+var(--mystic-step))] pointer-coarse:text-base pointer-coarse:leading-[normal]"
        />
        <Field.Label
          className={cn(
            fieldLabel,
            "max-w-[calc(100%-4rem)] group-data-status/field:max-w-[calc(100%-5.5rem)] peer-focus:-translate-y-2 peer-focus:scale-[.857] peer-focus:not-group-data-[status=error]/field:text-mystic-ink peer-autofill:-translate-y-2 peer-autofill:scale-[.857] peer-not-placeholder-shown:-translate-y-2 peer-not-placeholder-shown:scale-[.857]"
          )}
        >
          {label}
        </Field.Label>
        {status === "idle" ? null : (
          <StatusIcon
            status={status}
            className="pointer-events-none absolute end-[calc(2.75rem+var(--mystic-step))] top-[calc(0.9375rem+var(--mystic-half))] text-mystic-mute"
          />
        )}
        <button
          type="button"
          aria-label={showLabel}
          aria-pressed={revealed}
          aria-controls={id}
          disabled={disabled}
          onClick={() => reveal(!revealed)}
          // The cursor stays in the field
          onPointerDown={(event) => event.preventDefault()}
          onMouseDown={(event) => event.preventDefault()}
          data-inner=""
          className="absolute end-2 top-2 grid size-(--mystic-height-small) cursor-pointer place-items-center rounded-(--mystic-radius-small) text-mystic-mute outline-0 outline-(--mystic-ring) transition-colors duration-200 select-none [-webkit-tap-highlight-color:transparent] hover:text-mystic-ink focus-visible:outline-2 disabled:cursor-not-allowed disabled:hover:text-mystic-mute aria-pressed:text-mystic-ink pointer-coarse:after:absolute pointer-coarse:after:-inset-2"
        >
          <EyeMark shut={!revealed} />
        </button>
      </FieldControl>
      {strength ? (
        // Field, line and hint are one group: closer to each other than to what follows
        <div className="px-(--mystic-pad) pt-[calc(var(--mystic-gap)-var(--mystic-half)-.5rem)]">
          <div className="flex h-5 items-center">
            <Bar
              level={level}
              part={guess ? guess.part : level / 4}
              label={strengthLabel}
              words={strengthLabels}
            />
            {/* Its place is as wide as the longest word, so the bar keeps its length from word to word */}
            <span
              className={cn(
                "grid text-end text-[0.8125rem]/5 whitespace-nowrap text-mystic-mute transition-[grid-template-columns,margin] duration-(--mystic-duration) ease-mystic motion-reduce:transition-none",
                level
                  ? "ms-3 grid-cols-[minmax(0,1fr)]"
                  : "grid-cols-[minmax(0,0fr)]"
              )}
            >
              <span className="grid min-w-0 overflow-x-clip">
                {strengthLabels.map((word, index) => (
                  <span
                    key={word}
                    aria-hidden="true"
                    className={cn(
                      "col-start-1 row-start-1 motion-reduce:transition-none",
                      // One has gone before the next one can be read
                      index + 1 === level
                        ? "[transition:translate_var(--mystic-duration)_var(--mystic-ease),opacity_.2s_.08s_ease-out]"
                        : "[transition:translate_var(--mystic-duration)_var(--mystic-ease),opacity_.1s_ease-out]",
                      index + 1 < level && "-translate-y-1.5 opacity-0",
                      index + 1 > level && "translate-y-1.5 opacity-0",
                      index === 3 && "text-mystic-success"
                    )}
                  >
                    {word}
                  </span>
                ))}
              </span>
            </span>
          </div>
          <span aria-live="polite" className="sr-only">
            {level ? strengthLabels[level - 1] : null}
          </span>
        </div>
      ) : null}
      <FieldMessage
        status={caps && status !== "error" ? "idle" : status}
        className={strength ? "pt-0" : undefined}
      >
        {caps && status !== "error" ? capsLockLabel : message}
      </FieldMessage>
    </Field.Root>
  )
}

/** One line that takes in the stones ahead of it, one after the other. */
function Bar({
  level,
  part,
  label,
  words,
}: {
  level: Strength
  /** How far the line has come, from 0 to 1. With every letter it goes on a little. */
  part: number
  label: string
  words: readonly string[]
}) {
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={4}
      aria-valuenow={level}
      aria-valuetext={level ? words[level - 1] : undefined}
      className="relative h-1 flex-1 bg-[radial-gradient(circle,var(--mystic-ahead)_1.5px,transparent_2px)] bg-size-[8px_4px] [background-repeat:round_no-repeat]"
    >
      <span
        className={cn(
          "absolute inset-y-0 start-0 rounded-full bg-mystic-mute [transition:width_var(--mystic-duration)_var(--mystic-ease),background-color_.3s,opacity_.2s] motion-reduce:transition-none",
          level > 1 && "bg-mystic-ink",
          level > 3 && "bg-mystic-success",
          !level && "opacity-0"
        )}
        style={{ width: `max(${Math.round(part * 1000) / 10}%, .25rem)` }}
      />
    </div>
  )
}

/* Turning the dots over */

function stopTurning(input: HTMLElement | null, layer: HTMLElement | null) {
  if (!input || !layer?.firstChild) return
  layer.replaceChildren()
  delete input.dataset.turning
}

/** Dots become letters from the first to the last, and letters become dots from the last to the first. */
function turnOver(
  input: HTMLInputElement | null,
  layer: HTMLElement | null,
  shows: boolean
) {
  if (!input || !layer) return
  stopTurning(input, layer)
  const signs = [...input.value]
  // What does not fit into the field is scrolled, and then nobody knows where a letter stands
  const fits = input.scrollWidth <= input.clientWidth + 1
  if (!signs.length || signs.length > 40 || !fits || prefersReducedMotion())
    return

  const cells = signs.map((sign) => {
    const cell = document.createElement("span")
    cell.style.cssText = "position:relative;flex:none"
    const [letter, dot] = [sign, sign].map((text) => {
      const face = document.createElement("span")
      face.textContent = text
      face.style.cssText = "display:inline-block"
      cell.append(face)
      return face
    })
    dot.style.cssText +=
      ";position:absolute;inset:0 auto auto 0;-webkit-text-security:disc"
    return { cell, letter, dot }
  })
  layer.replaceChildren(...cells.map(({ cell }) => cell))
  input.dataset.turning = ""

  const widths = cells.map(({ letter, dot }) => [
    dot.getBoundingClientRect().width,
    letter.getBoundingClientRect().width,
  ])
  const each = Math.min(24, 320 / signs.length)
  let last: Animation | undefined
  cells.forEach(({ cell, letter, dot }, index) => {
    const delay = (shows ? index : signs.length - 1 - index) * each
    const [small, wide] = widths[index]
    const from = shows ? small : wide
    const to = shows ? wide : small
    const move = springTo(
      cell,
      { width: [`${from}px`, `${to}px`] },
      { delay, fill: "both" }
    )
    const [comes, goes] = shows ? [letter, dot] : [dot, letter]
    springTo(
      comes,
      { opacity: [0, 1], transform: ["translateY(45%) scale(.5)", "none"] },
      { delay, fill: "both" }
    )
    goes.animate(
      { opacity: [1, 0], transform: ["none", "translateY(-35%) scale(.6)"] },
      { duration: 140, delay, fill: "both", easing: "ease-out" }
    )
    if (index === (shows ? signs.length - 1 : 0)) last = move
  })
  if (last)
    last.onfinish = () => {
      if (cells[0].cell.parentElement === layer) stopTurning(input, layer)
    }
}

/* Guessing */

const common =
  "password passwort sifre parola qwerty qwertz azerty asdf letmein welcome admin login dragon monkey master iloveyou princess football baseball superman batman sunshine shadow secret abc123 trustno1 starwars hello freedom whatever 123456 654321 111111 000000".split(
    " "
  )

const spoken: Record<string, string> = {
  "0": "o",
  "1": "i",
  "3": "e",
  "4": "a",
  "5": "s",
  "7": "t",
  "@": "a",
  $: "s",
  "!": "i",
}

/**
 * How hard a password is to guess, from what a guesser tries first: known words, rows of keys, repeats, and what
 * is known about the person. An estimate for whoever types it. The server decides what is allowed.
 */
const strengthOf = (password: string, avoid?: readonly string[]): Strength =>
  guessOf(password, avoid).level

function guessOf(
  password: string,
  avoid: readonly string[] = []
): { level: Strength; part: number } {
  if (!password) return { level: 0, part: 0 }
  const lower = password.toLowerCase()
  const read = [...lower].map((sign) => spoken[sign] ?? sign).join("")
  const known = [
    ...common,
    ...avoid.flatMap((words) => words.toLowerCase().split(/[\s@._-]+/)),
  ].filter((word) => word.length > 2)

  // A known word is one guess, however long it is
  const free = new Array<number>(password.length).fill(1)
  for (const word of known)
    for (const text of [lower, read])
      for (
        let at = text.indexOf(word);
        at >= 0;
        at = text.indexOf(word, at + 1)
      )
        free.fill(0.12, at, at + word.length)

  const seen = new Map<string, number>()
  for (let at = 0; at < password.length; at++) {
    const step = at ? lower.charCodeAt(at) - lower.charCodeAt(at - 1) : 9
    if (Math.abs(step) <= 1) free[at] = Math.min(free[at], 0.2)
    const times = seen.get(lower[at]) ?? 0
    seen.set(lower[at], times + 1)
    if (times > 1) free[at] *= 0.75
  }

  const kinds = [
    [/[a-z]/, 26],
    [/[A-Z]/, 26],
    [/\d/, 10],
    [/[^\w]|_/, 24],
    [/[^\x20-\x7e]/, 60],
  ] as const
  const signs = kinds.reduce(
    (sum, [kind, size]) => sum + (kind.test(password) ? size : 0),
    0
  )
  const bits =
    free.reduce((sum, part) => sum + part, 0) * Math.log2(Math.max(signs, 10))
  if (password.length < 8 || bits < 34)
    return { level: 1, part: 0.25 * Math.min(bits / 34, 1) }
  if (bits < 50) return { level: 2, part: 0.25 + (bits - 34) / 64 }
  return bits < 66
    ? { level: 3, part: 0.5 + (bits - 50) / 50 }
    : { level: 4, part: 1 }
}

export { PasswordField, strengthOf, type PasswordFieldProps, type Strength }
