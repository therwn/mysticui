"use client"

import * as React from "react"
import { DirectionProvider } from "@base-ui/react/direction-provider"
import { Field } from "@base-ui/react/field"
import { OTPField } from "@base-ui/react/otp-field"

import { cn } from "@/lib/utils"
import { prefersReducedMotion, springTo } from "@/lib/mystic-motion"
import { CipherCharacter } from "@/components/mystic/code-cipher"
import {
  FieldControl,
  FieldMessage,
  useFieldState,
  useFormReset,
  type FieldStatus,
} from "@/components/mystic/field"
import { StatusIcon } from "@/components/mystic/status-icon"

type CodeFieldProps = {
  /** Stands above the field: "Code from the email". */
  label: React.ReactNode
  /** How many characters the code has. */
  length?: number
  /** Leaves a gap after so many, as the code is printed: 3 for 123 456. */
  groupSize?: number
  /** Takes letters too, and makes them capitals. Without it only digits get in. */
  letters?: boolean
  /** Shows dots in place of the characters. For a PIN, not for a code that was just sent. */
  hidden?: boolean
  /** "cipher" writes in runes. What is typed is solved out of them, and turns back into them while it is checked. */
  variant?: "plain" | "cipher"
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** The last character is there. The moment to check the code. */
  onComplete?: (value: string) => void
  message?: React.ReactNode
  /** While loading the code cannot be changed, and a wave runs through it. */
  status?: FieldStatus
  /** The name of one place for screen readers. */
  placeLabel?: (place: number, length: number) => string
  name?: string
  required?: boolean
  disabled?: boolean
  autoFocus?: boolean
  id?: string
  /** The first place, for example to focus it. */
  ref?: React.Ref<HTMLInputElement>
  /** Applies to the whole field, for example where it stands. */
  className?: string
}

/**
 * One field with a place for each character. One patch moves on to the place that is next. Pasting and
 * the code that a phone offers above its keyboard fill all of them at once.
 */
function CodeField({
  label,
  length = 6,
  groupSize,
  letters = false,
  hidden = false,
  variant = "plain",
  value,
  defaultValue = "",
  onValueChange,
  onComplete,
  message: ownMessage,
  status: ownStatus = "idle",
  placeLabel = (place, length) => `Character ${place} of ${length}`,
  name,
  required,
  disabled,
  autoFocus,
  id,
  ref,
  className,
}: CodeFieldProps) {
  const { status, message } = useFieldState(name, ownStatus, ownMessage)
  const root = React.useRef<HTMLDivElement>(null)
  const [inner, setInner] = React.useState(defaultValue)
  const [active, setActive] = React.useState<number | null>(null)
  const current = value ?? inner
  const loading = status === "loading"
  const places = Array.from({ length }, (_, index) => index)
  useFormReset(root, () => setInner(defaultValue))

  // Those that came in with one paste follow each other. Typed one by one, none of them waits
  const last = React.useRef(current)
  const firstNewRef = React.useRef(0)
  React.useLayoutEffect(() => {
    last.current = current
  }, [current])

  // A code that was wrong is corrected in its places, so it never stops being full. It counts as typed with its
  // last place, or once nobody has typed for two seconds: reading the next one in the email takes a while
  const corrected = React.useRef(0)
  React.useEffect(() => () => clearTimeout(corrected.current), [])

  return (
    <Field.Root
      ref={root}
      data-slot="code-field"
      name={name}
      disabled={disabled}
      invalid={status === "error"}
      className={cn("w-fit max-w-full text-start", className)}
    >
      <div className="flex items-start justify-between gap-3 px-(--mystic-pad) pb-1.5 text-[0.8125rem]/5 text-mystic-mute">
        <Field.Label className="wrap-anywhere">{label}</Field.Label>
        {status === "idle" ? null : (
          <StatusIcon status={status} className="my-px" />
        )}
      </div>
      {/* A code runs from left to right in every language */}
      <DirectionProvider direction="ltr">
        <OTPField.Root
          id={id}
          length={length}
          validationType={letters ? "alphanumeric" : "numeric"}
          normalizeValue={letters ? capitals : undefined}
          mask={hidden}
          value={current}
          onValueChange={(next, { reason }) => {
            const before = last.current
            firstNewRef.current = differsAt(before, next)
            setInner(next)
            onValueChange?.(next)
            clearTimeout(corrected.current)
            if (
              reason === "input-change" &&
              before.length === length &&
              next.length === length
            )
              corrected.current = window.setTimeout(
                () => onComplete?.(next),
                before.at(-1) === next.at(-1) ? 2000 : 0
              )
          }}
          onValueComplete={(next) => {
            clearTimeout(corrected.current)
            onComplete?.(next)
          }}
          required={required}
          readOnly={loading}
        >
          <FieldControl
            data-slot="code-field-control"
            dir="ltr"
            status={status}
            disabled={disabled}
            className="flex w-full items-center p-1"
          >
            <Patch active={active} all={loading} />
            {places.map((index) => (
              <React.Fragment key={index}>
                {groupSize && index > 0 && index % groupSize === 0 ? (
                  <span
                    aria-hidden="true"
                    className="flex w-4 shrink-0 justify-center"
                  >
                    <span className="h-0.5 w-1.5 rounded-xs bg-(--mystic-ahead)" />
                  </span>
                ) : null}
                <div
                  data-slot="code-field-place"
                  className="group/place relative h-(--mystic-height-button) w-(--mystic-height-button) min-w-0 shrink"
                >
                  <OTPField.Input
                    ref={index === 0 ? ref : undefined}
                    autoFocus={autoFocus && index === 0}
                    aria-label={
                      index === 0 ? undefined : placeLabel(index + 1, length)
                    }
                    aria-busy={loading || undefined}
                    onFocus={() => setActive(index)}
                    onBlur={() => setActive(null)}
                    // On touch the text is 16px, or iOS zooms the page in. It is drawn below, so it can move
                    className="absolute inset-0 size-full cursor-text rounded-(--mystic-radius-button) bg-transparent text-center text-base/5 text-transparent caret-mystic-ink outline-none selection:bg-transparent selection:text-transparent disabled:cursor-not-allowed read-only:cursor-progress"
                  />
                  {variant === "cipher" ? (
                    <CipherCharacter
                      sign={current[index] ?? ""}
                      hidden={hidden}
                      place={index}
                      filled={current.length}
                      waiting={active === index}
                      reading={loading}
                      firstNewRef={firstNewRef}
                    />
                  ) : (
                    <Character
                      sign={current[index] ?? ""}
                      hidden={hidden}
                      place={index}
                      waiting={active === index}
                      reading={loading}
                      firstNewRef={firstNewRef}
                    />
                  )}
                </div>
              </React.Fragment>
            ))}
          </FieldControl>
        </OTPField.Root>
      </DirectionProvider>
      <FieldMessage status={status}>{message}</FieldMessage>
    </Field.Root>
  )
}

const capitals = (value: string) => value.toUpperCase()

function differsAt(before: string, after: string) {
  let at = 0
  while (at < after.length && before[at] === after[at]) at++
  return at
}

/** Lies behind the place that is next. While the code is checked, it holds all of them. */
function Patch({ active, all }: { active: number | null; all: boolean }) {
  const patch = React.useRef<HTMLSpanElement>(null)

  React.useLayoutEffect(() => {
    const element = patch.current
    const field = element?.parentElement
    if (!element || !field) return
    const places = field.querySelectorAll<HTMLElement>(
      "[data-slot=code-field-place]"
    )
    const place = () => {
      const from = all ? places[0] : places[active ?? 0]
      const to = all ? places[places.length - 1] : from
      if (!from || !to) return
      // Both take the same time, or its end runs out of the field when it lets go of all places
      element.style.translate = `${from.offsetLeft}px 0`
      element.style.width = `${to.offsetLeft + to.offsetWidth - from.offsetLeft}px`
    }
    const jump = () => {
      element.style.transition = "none"
      place()
      void element.offsetWidth
      element.style.transition = ""
    }
    const shown = all || active !== null
    if (shown) {
      // It slides from where it can still be seen
      if (getComputedStyle(element).opacity === "0") jump()
      else place()
    }
    element.style.opacity = shown ? "1" : "0"
    let width = field.offsetWidth
    const observer = new ResizeObserver(() => {
      if (width === field.offsetWidth) return
      width = field.offsetWidth
      jump()
    })
    observer.observe(field)
    return () => observer.disconnect()
  }, [active, all])

  return (
    <span
      ref={patch}
      aria-hidden="true"
      className="mystic-highlight pointer-events-none absolute top-1 left-0 h-(--mystic-height-button) rounded-(--mystic-radius-button) opacity-0 [transition:translate_var(--mystic-duration-fast)_var(--mystic-ease),width_var(--mystic-duration-fast)_var(--mystic-ease),opacity_.2s_ease] motion-reduce:transition-none"
    />
  )
}

/** One character as it is seen. It rises into its place, and leaves a small dot behind when it is taken back. */
function Character({
  sign,
  hidden,
  place,
  waiting,
  reading,
  firstNewRef,
}: {
  sign: string
  hidden: boolean
  place: number
  waiting: boolean
  reading: boolean
  firstNewRef: React.RefObject<number>
}) {
  const coming = React.useRef<HTMLSpanElement>(null)
  const going = React.useRef<HTMLSpanElement>(null)
  const last = React.useRef(sign)

  React.useLayoutEffect(() => {
    const was = last.current
    last.current = sign
    if (was === sign || !coming.current || !going.current) return
    if (prefersReducedMotion()) return
    coming.current.getAnimations().forEach((animation) => animation.cancel())
    if (sign) {
      springTo(
        coming.current,
        { translate: ["0 0.6rem", "0 0"], opacity: [0, 1] },
        { delay: Math.max(place - firstNewRef.current, 0) * 45 }
      )
      return
    }
    going.current.textContent = hidden ? "•" : was
    going.current.animate(
      {
        opacity: [1, 0],
        translate: ["0 0", "0 0.4rem"],
        visibility: ["visible", "visible"],
      },
      { duration: 160, easing: "ease-out" }
    )
  }, [sign, hidden, place, firstNewRef])

  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 grid place-items-center text-base/5 font-medium tabular-nums *:col-start-1 *:row-start-1"
    >
      <span
        className={cn(
          "size-1 rounded-full bg-(--mystic-ahead) transition-opacity duration-200",
          (sign || waiting) && "opacity-0"
        )}
      />
      <span
        ref={coming}
        className={cn(reading && "mystic-reading", hidden && "text-3xl/5")}
        style={{ "--at": place } as React.CSSProperties}
      >
        {sign && hidden ? "•" : sign}
      </span>
      <span ref={going} className={cn("invisible", hidden && "text-3xl/5")} />
    </span>
  )
}

export { CodeField, type CodeFieldProps }
