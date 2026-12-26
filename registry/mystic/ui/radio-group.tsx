"use client"

import * as React from "react"
import { Field } from "@base-ui/react/field"
import { Fieldset } from "@base-ui/react/fieldset"
import { Radio } from "@base-ui/react/radio"
import { RadioGroup as GroupPrimitive } from "@base-ui/react/radio-group"

import { cn } from "@/lib/utils"
import { prefersReducedMotion, springTo } from "@/lib/mystic-motion"
import {
  Choice,
  choiceLegend,
  ChoiceRow,
  markFill,
  type ChoiceOption,
  type ChoiceStatus,
} from "@/components/mystic/choice"
import { useFormReset } from "@/components/mystic/field"

type RadioGroupProps<Value extends string> = {
  /** Names the group. */
  label: React.ReactNode
  /** The same shape as the options of Select. */
  options: readonly ChoiceOption<Value>[]
  /** null or an empty string means nothing is chosen. */
  value?: Value | "" | null
  defaultValue?: Value | "" | null
  onValueChange?: (value: Value) => void
  message?: React.ReactNode
  status?: ChoiceStatus
  name?: string
  required?: boolean
  disabled?: boolean
  id?: string
  /** focus() goes to the chosen option, or to the first one. */
  ref?: React.Ref<HTMLInputElement>
  onBlur?: React.FocusEventHandler<HTMLDivElement>
  /** Applies to the whole group. */
  className?: string
}

function RadioGroup<Value extends string>({
  label,
  options,
  value,
  defaultValue = null,
  onValueChange,
  message,
  status = "idle",
  name,
  required,
  disabled,
  id,
  ref,
  onBlur,
  className,
}: RadioGroupProps<Value>) {
  const [inner, setInner] = React.useState(defaultValue)
  const current = (value === undefined ? inner : value) || null
  const group = React.useRef<HTMLDivElement>(null)
  const catchPeg = usePeg(group, current)
  useFormReset(group, () => setInner(defaultValue))

  return (
    <Field.Root
      data-slot="radio-group"
      name={name}
      disabled={disabled}
      invalid={status === "error"}
      className={cn("text-start", className)}
    >
      <Choice status={status} message={message}>
        <Fieldset.Root
          render={
            <GroupPrimitive
              ref={group}
              id={id}
              inputRef={ref}
              onBlur={onBlur}
              required={required}
              value={current}
              onValueChange={(next) => {
                catchPeg()
                setInner(next as Value)
                onValueChange?.(next as Value)
              }}
            />
          }
        >
          <Fieldset.Legend className={choiceLegend}>{label}</Fieldset.Legend>
          {options.map((option) => (
            <Field.Item key={option.value} disabled={option.disabled}>
              <ChoiceRow
                label={option.label}
                description={option.description}
                disabled={disabled || option.disabled}
              >
                <Radio.Root
                  value={option.value}
                  className="mystic-mark relative size-5 rounded-full outline-0 data-checked:z-1"
                >
                  {option.value === current ? (
                    <span
                      data-slot="radio-peg"
                      data-tone="primary"
                      className={markFill}
                    >
                      <span className="size-2 rounded-full bg-current" />
                    </span>
                  ) : null}
                </Radio.Root>
              </ChoiceRow>
            </Field.Item>
          ))}
        </Fieldset.Root>
      </Choice>
    </Field.Root>
  )
}

const pegIn = (group: HTMLElement | null) =>
  group?.querySelector("[data-slot=radio-peg]") ?? null

/** There is one peg for the whole group. It moves from hole to hole, and springs in the first time. */
function usePeg(
  group: React.RefObject<HTMLDivElement | null>,
  value: string | null
) {
  const last = React.useRef({ value, hole: null as Element | null })
  const seen = React.useRef<DOMRect>(null)

  React.useLayoutEffect(() => {
    const peg = pegIn(group.current)
    const from = last.current
    const start = seen.current ?? from.hole?.getBoundingClientRect()
    last.current = { value, hole: peg?.parentElement ?? null }
    seen.current = null
    if (!peg || from.value === value || prefersReducedMotion()) return

    if (from.value !== null && start) {
      const to = peg.getBoundingClientRect()
      springTo(peg, {
        translate: [`${start.x - to.x}px ${start.y - to.y}px`, "0px 0px"],
      })
    } else {
      springTo(peg, { scale: [0.5, 1], opacity: [0, 1] })
    }
  }, [group, value])

  /** Call it right before the value changes: the peg may still be on its way from the last change. */
  return () => {
    seen.current = pegIn(group.current)?.getBoundingClientRect() ?? null
  }
}

export {
  RadioGroup,
  type ChoiceOption as RadioOption,
  type RadioGroupProps,
}
