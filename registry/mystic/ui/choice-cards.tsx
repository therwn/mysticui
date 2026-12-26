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
  markFill,
  type ChoiceOption,
  type ChoiceStatus,
} from "@/components/mystic/choice"
import { useFieldState, useFormReset } from "@/components/mystic/field"

type ChoiceCard<Value extends string = string> = ChoiceOption<Value> & {
  icon?: React.ReactNode
  /** Stands below the words, at the same height on every card: a price, or how long it takes. */
  note?: React.ReactNode
}

type ChoiceCardsProps<Value extends string> = {
  /** Names the group. */
  label: React.ReactNode
  options: readonly ChoiceCard<Value>[]
  /** null or an empty string means nothing is chosen. */
  value?: Value | "" | null
  defaultValue?: Value | "" | null
  onValueChange?: (value: Value) => void
  /** At most this many beside each other. Where there is less room, there are fewer. */
  columns?: number
  message?: React.ReactNode
  status?: ChoiceStatus
  name?: string
  required?: boolean
  disabled?: boolean
  id?: string
  /** focus() goes to the chosen card, or to the first one. */
  ref?: React.Ref<HTMLInputElement>
  /** Applies to the whole group. */
  className?: string
}

/** One of a few, with room to explain each. The card that is chosen gets its edge where it stands. Nothing travels from card to card. */
function ChoiceCards<Value extends string>({
  label,
  options,
  value,
  defaultValue = null,
  onValueChange,
  columns = 3,
  message: ownMessage,
  status: ownStatus = "idle",
  name,
  required,
  disabled,
  id,
  ref,
  className,
}: ChoiceCardsProps<Value>) {
  const { status, message } = useFieldState(name, ownStatus, ownMessage)
  const [inner, setInner] = React.useState(defaultValue)
  const current = (value === undefined ? inner : value) || null
  const group = React.useRef<HTMLDivElement>(null)
  useFormReset(group, () => setInner(defaultValue))

  return (
    <Field.Root
      data-slot="choice-cards"
      name={name}
      disabled={disabled}
      invalid={status === "error"}
      className={cn("text-start", className)}
    >
      <Choice status={status} message={message} messageClassName="pt-2 pb-0">
        <Fieldset.Root
          render={
            <RadioGroup
              ref={group}
              id={id}
              inputRef={ref}
              required={required}
              value={current}
              onValueChange={(next) => {
                setInner(next as Value)
                onValueChange?.(next as Value)
              }}
            />
          }
        >
          <Fieldset.Legend className={cn(choiceLegend, "pb-2")}>
            {label}
          </Fieldset.Legend>
          <div
            style={{ "--columns": columns } as React.CSSProperties}
            className="grid grid-cols-[repeat(auto-fit,minmax(max(min(100%,11rem),(100%-(var(--columns)-1)*var(--mystic-gap))/var(--columns)),1fr))] gap-(--mystic-gap)"
          >
            {options.map((option) => {
              const chosen = option.value === current
              const off = disabled || option.disabled
              return (
                <Field.Item
                  key={option.value}
                  disabled={option.disabled}
                  data-slot="choice-card"
                  data-pressable=""
                  data-disabled={off ? "" : undefined}
                  className="group/choice mystic-plate relative flex flex-col gap-3 rounded-(--mystic-radius-control) p-(--mystic-pad) text-sm/5 outline-0 outline-offset-2 outline-(--mystic-ring) has-data-checked:z-1 has-focus-visible:outline-2 data-disabled:opacity-42 [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4.5"
                >
                  <div className="flex items-start gap-3">
                    {option.icon ? (
                      <span className="flex h-5 items-center">
                        {option.icon}
                      </span>
                    ) : null}
                    {/* The label covers the card. A link inside it stays above that cover */}
                    <Field.Label className="min-w-0 flex-1 cursor-pointer font-medium text-pretty wrap-anywhere select-none [-webkit-tap-highlight-color:transparent] group-data-disabled/choice:cursor-not-allowed after:absolute after:inset-0 after:rounded-[inherit] [&_a]:relative [&_a]:z-1">
                      {option.label}
                    </Field.Label>
                    <Radio.Root
                      value={option.value}
                      className="mystic-mark relative size-5 shrink-0 rounded-full outline-none!"
                    >
                      <span
                        data-slot="radio-peg"
                        data-tone="primary"
                        className={cn(
                          markFill,
                          "[transition:scale_var(--mystic-duration)_var(--mystic-ease),opacity_.18s_ease-out] motion-reduce:transition-none",
                          !chosen && "scale-50 opacity-0"
                        )}
                      >
                        <span className="size-2 rounded-full bg-current" />
                      </span>
                    </Radio.Root>
                  </div>
                  {option.description ? (
                    <Field.Description
                      render={<div />}
                      className="-mt-2 text-[0.8125rem]/5 text-pretty wrap-anywhere text-mystic-mute"
                    >
                      {option.description}
                    </Field.Description>
                  ) : null}
                  {option.note ? (
                    <div className="mt-auto text-[0.8125rem]/5 font-medium text-pretty wrap-anywhere tabular-nums">
                      {option.note}
                    </div>
                  ) : null}
                  <span
                    data-slot="choice-frame"
                    aria-hidden="true"
                    className={cn(
                      "pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_1.5px_var(--mystic-ink)] [transition:opacity_.25s_ease-out] motion-reduce:transition-none forced-colors:border-2 forced-colors:border-[Highlight]",
                      !chosen && "opacity-0"
                    )}
                  />
                </Field.Item>
              )
            })}
          </div>
        </Fieldset.Root>
      </Choice>
    </Field.Root>
  )
}

export { ChoiceCards, type ChoiceCard, type ChoiceCardsProps }
