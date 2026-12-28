"use client"

import * as React from "react"
import { Field } from "@base-ui/react/field"
import { Fieldset } from "@base-ui/react/fieldset"
import { Radio } from "@base-ui/react/radio"
import { RadioGroup } from "@base-ui/react/radio-group"

import { cn } from "@/lib/utils"
import {
  Choice,
  choiceLegend,
  type ChoiceStatus,
} from "@/components/mystic/choice"
import { useFieldState, useFormReset } from "@/components/mystic/field"
import { StarMark } from "@/components/mystic/marks"
import { useLanguage } from "@/lib/mystic-language"
import { prefersReducedMotion, springTo } from "@/lib/mystic-motion"

type RatingProps = {
  /** What is rated, such as "How was your stay?". */
  label: React.ReactNode
  /** From 1. null means nobody has said anything yet. */
  value?: number | null
  defaultValue?: number | null
  /** null when the chosen star was pressed once more, which only takes it back without `required`. */
  onValueChange?: (value: number | null) => void
  /** How many stars there are. */
  count?: number
  /** A word for each star, from the lowest. Shown beside them, and read out. */
  words?: readonly string[]
  /** What a star is called for screen readers where there is no word. */
  starLabel?: (stars: number) => string
  message?: React.ReactNode
  status?: ChoiceStatus
  name?: string
  required?: boolean
  disabled?: boolean
  id?: string
  /** focus() goes to the chosen star, or to the first one. */
  ref?: React.Ref<HTMLInputElement>
  onBlur?: React.FocusEventHandler<HTMLDivElement>
  className?: string
}

/** Stars that fill up to the pointer, one after the other. To show a rating, use Stars. */
function Rating({
  label,
  value,
  defaultValue = null,
  onValueChange,
  count = 5,
  words,
  starLabel = (stars) => (stars === 1 ? "1 star" : `${stars} stars`),
  message: ownMessage,
  status: ownStatus = "idle",
  name,
  required,
  disabled,
  id,
  ref,
  onBlur,
  className,
}: RatingProps) {
  const { status, message } = useFieldState(name, ownStatus, ownMessage)
  const [inner, setInner] = React.useState(defaultValue)
  const [pointed, setPointed] = React.useState<number | null>(null)
  const current = value === undefined ? inner : value
  const shown = pointed ?? current ?? 0
  const group = React.useRef<HTMLDivElement>(null)
  useFormReset(group, () => setInner(defaultValue))

  // The wave starts where the last one ended
  const [wave, setWave] = React.useState({ from: 0, to: shown })
  if (wave.to !== shown) setWave({ from: wave.to, to: shown })

  function change(next: number | null, star: Element | null) {
    setInner(next)
    onValueChange?.(next)
    const mark = star?.querySelector("[data-slot=mark]")
    if (next && mark && !prefersReducedMotion())
      springTo(mark, { scale: [0.7, 1] })
  }

  const word = words?.[shown - 1]
  return (
    <Field.Root
      data-slot="rating"
      name={name}
      disabled={disabled}
      invalid={status === "error"}
      className={cn("text-start", className)}
    >
      <Choice status={status} message={message}>
        <Fieldset.Root
          render={
            <RadioGroup
              ref={group}
              id={id}
              inputRef={ref}
              onBlur={onBlur}
              required={required}
              value={current ?? 0}
              onValueChange={(next) =>
                change(
                  next as number,
                  group.current?.querySelector(`[data-star="${next}"]`) ?? null
                )
              }
            />
          }
        >
          <Fieldset.Legend className={cn(choiceLegend, "pb-0")}>
            {label}
          </Fieldset.Legend>
          <div className="flex flex-wrap items-center">
            <div
              className="-ms-1 flex pointer-coarse:-ms-2.5 transition-opacity duration-250 in-data-disabled:opacity-42"
              onPointerLeave={() => setPointed(null)}
            >
              {Array.from({ length: count }, (_, index) => {
                const stars = index + 1
                const { from, to } = wave
                const turn = to > from ? stars - from - 1 : from - stars
                return (
                  // Each star needs an id of its own
                  <Field.Item key={stars} className="contents">
                    <Radio.Root
                      value={stars}
                      data-star={stars}
                      aria-label={words?.[index] ?? starLabel(stars)}
                      onPointerEnter={(event) => {
                        if (event.pointerType === "mouse" && !disabled)
                          setPointed(stars)
                      }}
                      onClick={(event) => {
                        if (stars !== current || required || disabled) return
                        // Pressed once more, it is taken back
                        setPointed(null)
                        change(null, event.currentTarget)
                      }}
                      className="grid size-(--mystic-height-small) cursor-pointer place-items-center rounded-(--mystic-radius-small) text-mystic-ink outline-0 outline-offset-[-2px] outline-(--mystic-ring) [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 data-disabled:cursor-not-allowed pointer-coarse:size-11"
                    >
                      <StarMark
                        fill={stars <= shown ? 1 : 0}
                        className="size-6"
                        style={{
                          transitionDelay: `${Math.min(Math.max(turn, 0), 8) * 35}ms`,
                        }}
                      />
                    </Radio.Root>
                  </Field.Item>
                )
              })}
            </div>
            {words ? <Words words={words} at={shown - 1} word={word} /> : null}
          </div>
        </Fieldset.Root>
      </Choice>
    </Field.Root>
  )
}

/** All words lie over each other, so the place is as wide as the longest and nothing beside it moves. */
function Words({
  words,
  at,
  word,
}: {
  words: readonly string[]
  at: number
  word: string | undefined
}) {
  return (
    <span
      aria-hidden="true"
      data-word={word}
      className="ms-2 grid text-sm/5 text-mystic-mute"
    >
      {words.map((text, index) => (
        <span
          key={text}
          className={cn(
            "col-start-1 row-start-1 motion-reduce:transition-none",
            // One has gone before the next one can be read
            index === at
              ? "[transition:translate_var(--mystic-duration)_var(--mystic-ease),opacity_.2s_.08s_ease-out]"
              : "[transition:translate_var(--mystic-duration)_var(--mystic-ease),opacity_.1s_ease-out]",
            index < at && "-translate-y-2 opacity-0",
            index > at && "translate-y-2 opacity-0"
          )}
        >
          {text}
        </span>
      ))}
    </span>
  )
}

type StarsProps = Omit<React.ComponentProps<"span">, "children"> & {
  /** Any number, such as 4.3. */
  value: number
  count?: number
  /** `sm` stands beside a line of text, `md` beside a title. */
  size?: "sm" | "md"
  /** Writes the number beside the stars. */
  showValue?: boolean
  /** What screen readers say. */
  label?: string
}

/** Shows a rating, also a part of a star. It is only read. */
function Stars({
  value,
  count = 5,
  size = "sm",
  showValue,
  label = `${value} out of ${count} stars`,
  className,
  ...props
}: StarsProps) {
  const language = useLanguage()
  return (
    <span
      data-slot="stars"
      role="img"
      aria-label={label}
      className={cn(
        "inline-flex items-center gap-2 align-middle whitespace-nowrap",
        className
      )}
      {...props}
    >
      <span className="flex gap-0.5">
        {Array.from({ length: count }, (_, index) => (
          <StarMark
            key={index}
            fill={Math.min(Math.max(value - index, 0), 1)}
            className={size === "sm" ? "size-4" : "size-5"}
          />
        ))}
      </span>
      {showValue ? (
        <span className="text-[0.8125rem]/5 text-mystic-mute tabular-nums">
          {value.toLocaleString(language, {
            minimumFractionDigits: 1,
            maximumFractionDigits: 1,
          })}
        </span>
      ) : null}
    </span>
  )
}

export { Rating, Stars, type RatingProps, type StarsProps }
