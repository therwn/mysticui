"use client"

import * as React from "react"
import { Field } from "@base-ui/react/field"
import { Switch as SwitchPrimitive } from "@base-ui/react/switch"

import { cn } from "@/lib/utils"
import { keepSpeed } from "@/lib/mystic-motion"
import { Check, Choice, ChoiceRow, markFill } from "@/components/mystic/choice"
import { useFieldState, useFormReset } from "@/components/mystic/field"
import { StatusIcon } from "@/components/mystic/status-icon"

type SwitchStatus = "idle" | "loading" | "error"

type SwitchShape = "soft" | "round"

type SwitchProps = Omit<
  React.ComponentProps<typeof SwitchPrimitive.Root>,
  "className" | "render" | "children" | "style" | "nativeButton"
> & {
  /** What is on or off. */
  label: React.ReactNode
  /** A second, quieter line. */
  description?: React.ReactNode
  /** One line below, for example why it went back. Makes its own room. */
  message?: React.ReactNode
  /** While loading, the thumb shows a spinner and does not move. */
  status?: SwitchStatus
  /** Draws a check in the thumb while it is on. */
  tick?: boolean
  /** "soft" has the corners of a checkbox, "round" is round all the way. */
  shape?: SwitchShape
  /** Applies to the whole row, for example its width. */
  className?: string
}

function Switch({
  label,
  description,
  message: ownMessage,
  status: ownStatus = "idle",
  tick = false,
  shape = "soft",
  name,
  disabled,
  readOnly,
  className,
  checked,
  defaultChecked = false,
  onCheckedChange,
  ...props
}: SwitchProps) {
  React.useEffect(keepSpeed, [])
  const { status, message } = useFieldState(name, ownStatus, ownMessage)
  const root = React.useRef<HTMLDivElement>(null)
  const [inner, setInner] = React.useState(defaultChecked)
  useFormReset(root, () => setInner(defaultChecked))
  const loading = status === "loading"
  return (
    <Field.Root
      ref={root}
      data-slot="switch"
      name={name}
      disabled={disabled}
      invalid={status === "error"}
      className={cn("text-start", className)}
    >
      <Choice status={status} message={message}>
        <ChoiceRow
          label={label}
          description={description}
          disabled={disabled}
          side="end"
        >
          <SwitchPrimitive.Root
            checked={checked ?? inner}
            onCheckedChange={(next, details) => {
              onCheckedChange?.(next, details)
              if (!details.isCanceled) setInner(next)
            }}
            readOnly={readOnly || loading}
            aria-busy={loading || undefined}
            // The thumb is a checkbox on the move: 20px with a 6px corner. The track adds 4px around it
            className={cn(
              "group/switch mystic-well relative col-start-2 h-7 outline-0 outline-offset-2 outline-(--mystic-ring) [--mystic-well:var(--mystic-track)] focus-visible:outline-2 contrast-more:shadow-[inset_0_0_0_1.5px_var(--mystic-mute)] forced-colors:border",
              shape === "round"
                ? "rounded-full"
                : "rounded-[calc(var(--mystic-radius-key)+4px)]"
            )}
            {...props}
          >
            <span
              data-tone="primary"
              className={cn(
                markFill,
                "transition-opacity duration-280 group-data-unchecked/switch:opacity-0"
              )}
            />
            <SwitchPrimitive.Thumb
              className={cn(
                "mystic-knob absolute top-1 start-1 grid h-5 w-5 place-items-center text-mystic-ink [--mystic-knob:var(--mystic-thumb)] [--way:1] rtl:[--way:-1] [transition:translate_var(--mystic-duration)_var(--mystic-ease),width_var(--mystic-duration)_var(--mystic-ease),background-color_.28s_ease] motion-reduce:transition-none data-checked:translate-x-[calc(var(--way)*1rem)] data-checked:[--mystic-knob:var(--mystic-thumb-on)]",
                shape === "round" ? "rounded-full" : "rounded-(--mystic-radius-key)",
                // Pressed, it leans to where it will go
                !loading &&
                  !readOnly &&
                  "group-active/choice:not-group-data-disabled/choice:w-6 group-active/choice:not-group-data-disabled/choice:data-checked:translate-x-[calc(var(--way)*.75rem)]"
              )}
              render={(thumb, state) => (
                <span {...thumb}>
                  {tick ? <Check drawn={state.checked && !loading} /> : null}
                  {loading ? (
                    <StatusIcon
                      status="loading"
                      className="absolute size-3.5"
                    />
                  ) : null}
                </span>
              )}
            />
          </SwitchPrimitive.Root>
        </ChoiceRow>
      </Choice>
    </Field.Root>
  )
}

export { Switch, type SwitchProps, type SwitchShape, type SwitchStatus }
