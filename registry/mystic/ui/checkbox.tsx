"use client"

import * as React from "react"
import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox"
import { CheckboxGroup as GroupPrimitive } from "@base-ui/react/checkbox-group"
import { Field } from "@base-ui/react/field"
import { Fieldset } from "@base-ui/react/fieldset"

import { cn } from "@/lib/utils"
import {
  Check,
  Choice,
  choiceLegend,
  ChoiceRow,
  markFill,
  markLine,
  type ChoiceOption,
  type ChoiceStatus,
} from "@/components/mystic/choice"
import { useFieldState, useFormReset } from "@/components/mystic/field"

type CheckboxProps = Omit<
  React.ComponentProps<typeof CheckboxPrimitive.Root>,
  "className" | "render" | "children" | "style" | "parent" | "nativeButton"
> & {
  /** What is true when it is ticked. May hold a link. */
  label: React.ReactNode
  /** A second, quieter line. */
  description?: React.ReactNode
  /** One line below, for example what is missing. Makes its own room. */
  message?: React.ReactNode
  status?: ChoiceStatus
  /** Applies to the whole row, for example its width. */
  className?: string
}

function Checkbox({
  label,
  description,
  message: ownMessage,
  status: ownStatus = "idle",
  name,
  disabled,
  className,
  checked,
  defaultChecked = false,
  onCheckedChange,
  ...props
}: CheckboxProps) {
  const { status, message } = useFieldState(name, ownStatus, ownMessage)
  const root = React.useRef<HTMLDivElement>(null)
  const [inner, setInner] = React.useState(defaultChecked)
  useFormReset(root, () => setInner(defaultChecked))

  return (
    <Field.Root
      ref={root}
      data-slot="checkbox"
      name={name}
      disabled={disabled}
      invalid={status === "error"}
      className={cn("text-start", className)}
    >
      <Choice status={status} message={message} messageClassName="ps-8">
        <ChoiceRow label={label} description={description} disabled={disabled}>
          <CheckboxMark
            checked={checked ?? inner}
            onCheckedChange={(next, details) => {
              onCheckedChange?.(next, details)
              if (!details.isCanceled) setInner(next)
            }}
            {...props}
          />
        </ChoiceRow>
      </Choice>
    </Field.Root>
  )
}

type CheckboxGroupProps<Value extends string> = {
  /** Names the group. */
  label: React.ReactNode
  options: readonly ChoiceOption<Value>[]
  /** The values that are ticked. */
  value?: readonly Value[]
  defaultValue?: readonly Value[]
  onValueChange?: (value: Value[]) => void
  message?: React.ReactNode
  status?: ChoiceStatus
  name?: string
  disabled?: boolean
  id?: string
  /** The first box, for example to focus it. */
  ref?: React.Ref<HTMLElement>
  onBlur?: React.FocusEventHandler<HTMLDivElement>
  /** Applies to the whole group. */
  className?: string
}

function CheckboxGroup<Value extends string>({
  label,
  options,
  value,
  defaultValue,
  onValueChange,
  message: ownMessage,
  status: ownStatus = "idle",
  name,
  disabled,
  id,
  ref,
  onBlur,
  className,
}: CheckboxGroupProps<Value>) {
  const { status, message } = useFieldState(name, ownStatus, ownMessage)
  const root = React.useRef<HTMLDivElement>(null)
  const start = defaultValue ?? []
  const [inner, setInner] = React.useState(start)
  useFormReset(root, () => setInner(start))

  return (
    <Field.Root
      ref={root}
      data-slot="checkbox-group"
      name={name}
      disabled={disabled}
      invalid={status === "error"}
      className={cn("text-start", className)}
    >
      <Choice status={status} message={message}>
        <Fieldset.Root
          render={
            <GroupPrimitive
              id={id}
              onBlur={onBlur}
              value={[...(value ?? inner)]}
              onValueChange={(next) => {
                setInner(next as Value[])
                onValueChange?.(next as Value[])
              }}
            />
          }
        >
          <Fieldset.Legend className={choiceLegend}>{label}</Fieldset.Legend>
          {options.map((option, index) => (
            <Field.Item key={option.value} disabled={option.disabled}>
              <ChoiceRow
                label={option.label}
                description={option.description}
                disabled={disabled || option.disabled}
              >
                <CheckboxMark
                  ref={index === 0 ? ref : undefined}
                  value={option.value}
                />
              </ChoiceRow>
            </Field.Item>
          ))}
        </Fieldset.Root>
      </Choice>
    </Field.Root>
  )
}

/** The box alone, for a place without room for words, such as a row of a table. Give it an `aria-label`. */
function CheckboxMark({
  className,
  ...props
}: Omit<React.ComponentProps<typeof CheckboxPrimitive.Root>, "className"> & {
  className?: string
}) {
  return (
    <CheckboxPrimitive.Root
      className={cn(
        "mystic-mark relative size-5 rounded-(--mystic-radius-key) outline-0",
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        keepMounted
        render={(fill, state) => (
          <span
            {...fill}
            data-tone="primary"
            className={cn(
              markFill,
              !state.checked && !state.indeterminate && "scale-50 opacity-0"
            )}
          >
            <Check drawn={state.checked && !state.indeterminate}>
              <path
                d="M7.5 12h9"
                pathLength={1}
                className={markLine(state.indeterminate)}
              />
            </Check>
          </span>
        )}
      />
    </CheckboxPrimitive.Root>
  )
}

export {
  Checkbox,
  CheckboxGroup,
  CheckboxMark,
  type CheckboxGroupProps,
  type CheckboxProps,
  type ChoiceOption as CheckboxOption,
}
